-- Me app, database chunk 3: leave (yearly allowance, requests, approval).
-- People send, edit and void their own requests through the functions below; the owner approves or declines.
-- Days are counted as calendar days for now (public holidays and weekends are not skipped yet).

create table public.leave_settings (
  business_id  uuid primary key references public.businesses (id) on delete cascade,
  annual_days  numeric(4,1) not null default 18 check (annual_days between 0 and 365),
  sick_days    numeric(4,1) not null default 6  check (sick_days between 0 and 365),
  updated_at   timestamptz not null default now()
);

create table public.leave_requests (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  kind        text not null check (kind in ('annual', 'sick', 'unpaid')),
  from_date   date not null,
  to_date     date not null,
  part        text not null default 'full' check (part in ('full', 'first', 'second')),  -- first = morning / start of shift, second = evening / end of shift
  days        numeric(4,1) not null check (days > 0),
  status      text not null default 'pending' check (status in ('pending', 'approved', 'declined', 'void')),
  decided_by  uuid references auth.users (id),
  decided_at  timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (to_date >= from_date),
  check (part = 'full' or from_date = to_date)
);
create index leave_requests_user on public.leave_requests (business_id, user_id, from_date desc);

alter table public.leave_settings enable row level security;
alter table public.leave_requests enable row level security;
revoke all on public.leave_settings, public.leave_requests from anon, authenticated;
grant select on public.leave_settings, public.leave_requests to authenticated;

create policy "members read leave settings" on public.leave_settings
  for select to authenticated using ((select private.is_business_member(business_id)));
create policy "own or owner reads leave" on public.leave_requests
  for select to authenticated using (user_id = (select auth.uid()) or (select private.is_business_owner(business_id)));

create trigger leave_settings_updated_at before update on public.leave_settings
  for each row execute function private.set_updated_at();
create trigger leave_requests_updated_at before update on public.leave_requests
  for each row execute function private.set_updated_at();

-- The owner sets the yearly allowance.
create function public.save_leave_settings(p_business_id uuid, p_annual_days numeric, p_sick_days numeric)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not (select private.is_business_owner(p_business_id)) then
    raise exception 'Only the owner can change leave days' using errcode = 'insufficient_privilege';
  end if;
  if not (select private.business_is_writable(p_business_id)) then
    raise exception 'This business is read only' using errcode = 'insufficient_privilege';
  end if;
  insert into public.leave_settings (business_id, annual_days, sick_days)
  values (p_business_id, p_annual_days, p_sick_days)
  on conflict (business_id) do update set annual_days = excluded.annual_days, sick_days = excluded.sick_days;
end $$;
revoke all on function public.save_leave_settings(uuid, numeric, numeric) from public, anon;
grant execute on function public.save_leave_settings(uuid, numeric, numeric) to authenticated;

-- Shared checks for send and edit. p_id is the request being edited (null when sending).
create function private.check_leave(p_business_id uuid, p_uid uuid, p_id uuid, p_kind text, p_from date, p_to date, p_part text)
returns numeric language plpgsql security definer set search_path = '' as $$
declare v_days numeric; v_allow numeric; v_used numeric;
begin
  if not exists (select 1 from public.business_members m where m.business_id = p_business_id and m.user_id = p_uid and m.status = 'active') then
    raise exception 'You are not an active member of this business' using errcode = 'insufficient_privilege';
  end if;
  if not (select private.business_is_writable(p_business_id)) then
    raise exception 'This business is read only' using errcode = 'insufficient_privilege';
  end if;
  if p_to < p_from then raise exception 'The end date is before the start date'; end if;
  if p_part not in ('full', 'first', 'second') then raise exception 'Unknown day part'; end if;
  if p_part <> 'full' and p_to <> p_from then raise exception 'A half day must be a single day'; end if;
  v_days := case when p_part = 'full' then (p_to - p_from) + 1 else 0.5 end;
  if exists (
    select 1 from public.leave_requests r
     where r.business_id = p_business_id and r.user_id = p_uid and r.status in ('pending', 'approved')
       and r.id is distinct from p_id and r.from_date <= p_to and r.to_date >= p_from
       and not (p_part <> 'full' and r.part <> 'full' and r.part <> p_part and r.from_date = r.to_date and r.from_date = p_from)
  ) then
    raise exception 'You already have leave on those days';
  end if;
  if p_kind in ('annual', 'sick') then
    select case when p_kind = 'annual' then coalesce(s.annual_days, 18) else coalesce(s.sick_days, 6) end into v_allow
      from (select 1) o left join public.leave_settings s on s.business_id = p_business_id;
    select coalesce(sum(r.days), 0) into v_used from public.leave_requests r
     where r.business_id = p_business_id and r.user_id = p_uid and r.kind = p_kind and r.status in ('pending', 'approved')
       and r.id is distinct from p_id and extract(year from r.from_date) = extract(year from p_from);
    if v_used + v_days > v_allow then raise exception 'Not enough leave days left'; end if;
  end if;
  return v_days;
end $$;
revoke all on function private.check_leave(uuid, uuid, uuid, text, date, date, text) from public, anon, authenticated;

create function public.request_leave(p_business_id uuid, p_kind text, p_from date, p_to date, p_part text default 'full')
returns public.leave_requests language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := (select auth.uid()); v_days numeric; v_row public.leave_requests;
begin
  v_days := private.check_leave(p_business_id, v_uid, null, p_kind, p_from, p_to, p_part);
  insert into public.leave_requests (business_id, user_id, kind, from_date, to_date, part, days)
  values (p_business_id, v_uid, p_kind, p_from, p_to, p_part, v_days) returning * into v_row;
  return v_row;
end $$;
revoke all on function public.request_leave(uuid, text, date, date, text) from public, anon;
grant execute on function public.request_leave(uuid, text, date, date, text) to authenticated;

-- Edit your own request while it is still pending.
create function public.edit_leave(p_id uuid, p_kind text, p_from date, p_to date, p_part text default 'full')
returns public.leave_requests language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := (select auth.uid()); v_cur public.leave_requests; v_days numeric; v_row public.leave_requests;
begin
  select * into v_cur from public.leave_requests where id = p_id and user_id = v_uid;
  if v_cur.id is null then raise exception 'Request not found'; end if;
  if v_cur.status <> 'pending' then raise exception 'Only a pending request can be edited'; end if;
  v_days := private.check_leave(v_cur.business_id, v_uid, p_id, p_kind, p_from, p_to, p_part);
  update public.leave_requests set kind = p_kind, from_date = p_from, to_date = p_to, part = p_part, days = v_days
   where id = p_id returning * into v_row;
  return v_row;
end $$;
revoke all on function public.edit_leave(uuid, text, date, date, text) from public, anon;
grant execute on function public.edit_leave(uuid, text, date, date, text) to authenticated;

-- Void your own request while it is still pending.
create function public.void_leave(p_id uuid)
returns public.leave_requests language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := (select auth.uid()); v_row public.leave_requests;
begin
  update public.leave_requests set status = 'void'
   where id = p_id and user_id = v_uid and status = 'pending' returning * into v_row;
  if v_row.id is null then raise exception 'Only a pending request of yours can be voided'; end if;
  return v_row;
end $$;
revoke all on function public.void_leave(uuid) from public, anon;
grant execute on function public.void_leave(uuid) to authenticated;

-- The owner approves or declines a pending request. (A screen for this comes later.)
create function public.decide_leave(p_id uuid, p_approve boolean)
returns public.leave_requests language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := (select auth.uid()); v_biz uuid; v_row public.leave_requests;
begin
  select business_id into v_biz from public.leave_requests where id = p_id;
  if v_biz is null or not (select private.is_business_owner(v_biz)) then
    raise exception 'Only the owner can decide leave' using errcode = 'insufficient_privilege';
  end if;
  if not (select private.business_is_writable(v_biz)) then
    raise exception 'This business is read only' using errcode = 'insufficient_privilege';
  end if;
  update public.leave_requests
     set status = case when p_approve then 'approved' else 'declined' end, decided_by = v_uid, decided_at = now()
   where id = p_id and status = 'pending' returning * into v_row;
  if v_row.id is null then raise exception 'That request is no longer pending'; end if;
  return v_row;
end $$;
revoke all on function public.decide_leave(uuid, boolean) from public, anon;
grant execute on function public.decide_leave(uuid, boolean) to authenticated;
