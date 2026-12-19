-- Me app, database chunk 1: attendance (clock in and out) and the work hours it is judged against.
-- People clock in and out only through the two functions below; nobody edits attendance rows directly.

create table public.work_settings (
  business_id    uuid primary key references public.businesses (id) on delete cascade,
  shift_start    time not null default '08:00',
  shift_end      time not null default '17:00',
  grace_minutes  int  not null default 0 check (grace_minutes between 0 and 120),
  updated_at     timestamptz not null default now(),
  check (shift_end > shift_start)
);

create table public.attendance (
  id            uuid primary key default gen_random_uuid(),
  business_id   uuid not null references public.businesses (id) on delete cascade,
  user_id       uuid not null references auth.users (id) on delete cascade,
  work_date     date not null,                       -- the day in the business time zone
  clock_in      timestamptz not null,
  clock_out     timestamptz,
  late_minutes  int not null default 0 check (late_minutes >= 0),
  created_at    timestamptz not null default now(),
  unique (business_id, user_id, work_date),
  check (clock_out is null or clock_out >= clock_in)
);
create index attendance_user_day on public.attendance (business_id, user_id, work_date desc);

alter table public.work_settings enable row level security;
alter table public.attendance    enable row level security;
revoke all on public.work_settings, public.attendance from anon, authenticated;
grant select on public.work_settings, public.attendance to authenticated;

create policy "members read work settings" on public.work_settings
  for select to authenticated using ((select private.is_business_member(business_id)));
-- You see your own days; the owner sees everyone's.
create policy "own or owner reads attendance" on public.attendance
  for select to authenticated using (user_id = (select auth.uid()) or (select private.is_business_owner(business_id)));

create trigger work_settings_updated_at before update on public.work_settings
  for each row execute function private.set_updated_at();

-- The owner sets the work hours (one row per business, created on first save).
create function public.save_work_settings(p_business_id uuid, p_shift_start time, p_shift_end time, p_grace_minutes int)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not (select private.is_business_owner(p_business_id)) then
    raise exception 'Only the owner can change work hours' using errcode = 'insufficient_privilege';
  end if;
  if not (select private.business_is_writable(p_business_id)) then
    raise exception 'This business is read only' using errcode = 'insufficient_privilege';
  end if;
  if p_shift_end <= p_shift_start then raise exception 'The shift must end after it starts'; end if;
  insert into public.work_settings (business_id, shift_start, shift_end, grace_minutes)
  values (p_business_id, p_shift_start, p_shift_end, coalesce(p_grace_minutes, 0))
  on conflict (business_id) do update
    set shift_start = excluded.shift_start, shift_end = excluded.shift_end, grace_minutes = excluded.grace_minutes;
end $$;
revoke all on function public.save_work_settings(uuid, time, time, int) from public, anon;
grant execute on function public.save_work_settings(uuid, time, time, int) to authenticated;

-- Clock in for today. One clock-in a day; late minutes are counted from the shift start after the grace time.
create function public.clock_in(p_business_id uuid)
returns public.attendance language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_tz text; v_now timestamptz := now(); v_local timestamp; v_start time; v_grace int; v_late int; v_row public.attendance;
begin
  if not exists (select 1 from public.business_members m where m.business_id = p_business_id and m.user_id = v_uid and m.status = 'active') then
    raise exception 'You are not an active member of this business' using errcode = 'insufficient_privilege';
  end if;
  if not (select private.business_is_writable(p_business_id)) then
    raise exception 'This business is read only' using errcode = 'insufficient_privilege';
  end if;
  select b.time_zone into v_tz from public.businesses b where b.id = p_business_id;
  v_local := v_now at time zone v_tz;
  select coalesce(w.shift_start, time '08:00'), coalesce(w.grace_minutes, 0) into v_start, v_grace
    from (select 1) o left join public.work_settings w on w.business_id = p_business_id;
  v_late := greatest(0, floor(extract(epoch from (v_local::time - v_start)) / 60)::int);
  if v_late <= v_grace then v_late := 0; end if;
  begin
    insert into public.attendance (business_id, user_id, work_date, clock_in, late_minutes)
    values (p_business_id, v_uid, v_local::date, v_now, v_late) returning * into v_row;
  exception when unique_violation then
    raise exception 'You already clocked in today';
  end;
  return v_row;
end $$;
revoke all on function public.clock_in(uuid) from public, anon;
grant execute on function public.clock_in(uuid) to authenticated;

-- Clock out for today (needs a clock-in, and only once).
create function public.clock_out(p_business_id uuid)
returns public.attendance language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid()); v_tz text; v_day date; v_row public.attendance;
begin
  if not (select private.business_is_writable(p_business_id)) then
    raise exception 'This business is read only' using errcode = 'insufficient_privilege';
  end if;
  select b.time_zone into v_tz from public.businesses b where b.id = p_business_id;
  v_day := (now() at time zone v_tz)::date;
  update public.attendance a set clock_out = now()
   where a.business_id = p_business_id and a.user_id = v_uid and a.work_date = v_day and a.clock_out is null
   returning * into v_row;
  if v_row.id is null then raise exception 'Clock in first, or you already clocked out today'; end if;
  return v_row;
end $$;
revoke all on function public.clock_out(uuid) from public, anon;
grant execute on function public.clock_out(uuid) to authenticated;
