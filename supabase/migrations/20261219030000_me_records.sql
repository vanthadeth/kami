-- Me app, database chunk 4: the records an owner keeps about each person and the person reads in Me:
-- job description, monthly KPI results, payslips and rewards / letters.
-- Everyone reads only their own; the owner reads all and writes through the functions below (no direct writes).

create table public.job_descriptions (
  business_id      uuid not null references public.businesses (id) on delete cascade,
  user_id          uuid not null references auth.users (id) on delete cascade,
  purpose          text not null default '' check (char_length(purpose) <= 600),
  duties           text[] not null default '{}' check (cardinality(duties) <= 20),
  reports_to       text not null default '' check (char_length(reports_to) <= 120),
  employment_type  text not null default '' check (char_length(employment_type) <= 60),
  updated_at       timestamptz not null default now(),
  primary key (business_id, user_id)
);

create table public.kpi_scores (
  business_id  uuid not null references public.businesses (id) on delete cascade,
  user_id      uuid not null references auth.users (id) on delete cascade,
  month        date not null check (extract(day from month) = 1),
  score        int  not null check (score between 0 and 200),
  scored_on    date,                                   -- null while the month is still in progress
  primary key (business_id, user_id, month)
);

create table public.kpi_items (
  business_id  uuid not null references public.businesses (id) on delete cascade,
  user_id      uuid not null references auth.users (id) on delete cascade,
  month        date not null,
  position     smallint not null check (position between 1 and 6),
  name         text not null check (char_length(name) between 1 and 80),
  actual       numeric(14,2) not null,
  target       numeric(14,2) not null check (target > 0),
  unit         text not null default 'count' check (unit in ('money', 'count', 'percent')),
  note         text not null default '' check (char_length(note) <= 160),
  primary key (business_id, user_id, month, position),
  foreign key (business_id, user_id, month) references public.kpi_scores (business_id, user_id, month) on delete cascade
);

create table public.payslips (
  id                  uuid primary key default gen_random_uuid(),
  business_id         uuid not null references public.businesses (id) on delete cascade,
  user_id             uuid not null references auth.users (id) on delete cascade,
  period              date not null check (extract(day from period) = 1),
  fixed_salary        numeric(12,2) not null default 0 check (fixed_salary >= 0),
  achievement_salary  numeric(12,2) not null default 0 check (achievement_salary >= 0),
  allowance           numeric(12,2) not null default 0 check (allowance >= 0),
  commission          numeric(12,2) not null default 0 check (commission >= 0),
  bonus               numeric(12,2) not null default 0 check (bonus >= 0),
  nssf                numeric(12,2) not null default 0 check (nssf >= 0),
  tax                 numeric(12,2) not null default 0 check (tax >= 0),
  paid_on             date,
  status              text not null default 'published' check (status in ('draft', 'published')),
  created_at          timestamptz not null default now(),
  unique (business_id, user_id, period)
);

create table public.rewards (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  kind        text not null check (kind in ('award', 'letter')),
  title       text not null check (char_length(title) between 1 and 120),
  summary     text not null default '' check (char_length(summary) <= 160),
  body        text not null default '' check (char_length(body) <= 2000),
  from_name   text not null default '' check (char_length(from_name) <= 120),
  given_on    date not null default current_date,
  read_at     timestamptz,
  created_at  timestamptz not null default now()
);
create index rewards_user on public.rewards (business_id, user_id, given_on desc);

alter table public.job_descriptions enable row level security;
alter table public.kpi_scores       enable row level security;
alter table public.kpi_items        enable row level security;
alter table public.payslips         enable row level security;
alter table public.rewards          enable row level security;
revoke all on public.job_descriptions, public.kpi_scores, public.kpi_items, public.payslips, public.rewards from anon, authenticated;
grant select on public.job_descriptions, public.kpi_scores, public.kpi_items, public.payslips, public.rewards to authenticated;

create policy "own or owner reads job description" on public.job_descriptions
  for select to authenticated using (user_id = (select auth.uid()) or (select private.is_business_owner(business_id)));
create policy "own or owner reads kpi scores" on public.kpi_scores
  for select to authenticated using (user_id = (select auth.uid()) or (select private.is_business_owner(business_id)));
create policy "own or owner reads kpi items" on public.kpi_items
  for select to authenticated using (user_id = (select auth.uid()) or (select private.is_business_owner(business_id)));
create policy "own published or owner reads payslips" on public.payslips
  for select to authenticated using ((user_id = (select auth.uid()) and status = 'published') or (select private.is_business_owner(business_id)));
create policy "own or owner reads rewards" on public.rewards
  for select to authenticated using (user_id = (select auth.uid()) or (select private.is_business_owner(business_id)));

create trigger job_descriptions_updated_at before update on public.job_descriptions
  for each row execute function private.set_updated_at();

-- Shared check: the caller owns the business, it is writable, and the target is an active member.
create function private.check_owner_target(p_business_id uuid, p_user_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not (select private.is_business_owner(p_business_id)) then
    raise exception 'Only the owner can do this' using errcode = 'insufficient_privilege';
  end if;
  if not (select private.business_is_writable(p_business_id)) then
    raise exception 'This business is read only' using errcode = 'insufficient_privilege';
  end if;
  if not exists (select 1 from public.business_members m where m.business_id = p_business_id and m.user_id = p_user_id and m.status = 'active') then
    raise exception 'That person is not an active member';
  end if;
end $$;
revoke all on function private.check_owner_target(uuid, uuid) from public, anon, authenticated;

create function public.save_job_description(p_business_id uuid, p_user_id uuid, p_purpose text, p_duties text[], p_reports_to text, p_employment_type text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.check_owner_target(p_business_id, p_user_id);
  insert into public.job_descriptions (business_id, user_id, purpose, duties, reports_to, employment_type)
  values (p_business_id, p_user_id, coalesce(p_purpose, ''), coalesce(p_duties, '{}'), coalesce(p_reports_to, ''), coalesce(p_employment_type, ''))
  on conflict (business_id, user_id) do update
    set purpose = excluded.purpose, duties = excluded.duties, reports_to = excluded.reports_to, employment_type = excluded.employment_type;
end $$;
revoke all on function public.save_job_description(uuid, uuid, text, text[], text, text) from public, anon;
grant execute on function public.save_job_description(uuid, uuid, text, text[], text, text) to authenticated;

-- One month of KPI results. p_items is a json array: [{"name":"Sales","actual":8400,"target":9000,"unit":"money","note":"..."}].
create function public.save_kpi_month(p_business_id uuid, p_user_id uuid, p_month date, p_score int, p_scored_on date, p_items jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare v_item jsonb; v_pos smallint := 0;
begin
  perform private.check_owner_target(p_business_id, p_user_id);
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 6 then raise exception 'KPI items must be a list of at most 6'; end if;
  insert into public.kpi_scores (business_id, user_id, month, score, scored_on)
  values (p_business_id, p_user_id, p_month, p_score, p_scored_on)
  on conflict (business_id, user_id, month) do update set score = excluded.score, scored_on = excluded.scored_on;
  delete from public.kpi_items where business_id = p_business_id and user_id = p_user_id and month = p_month;
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_pos := v_pos + 1;
    insert into public.kpi_items (business_id, user_id, month, position, name, actual, target, unit, note)
    values (p_business_id, p_user_id, p_month, v_pos, v_item->>'name', (v_item->>'actual')::numeric, (v_item->>'target')::numeric,
            coalesce(v_item->>'unit', 'count'), coalesce(v_item->>'note', ''));
  end loop;
end $$;
revoke all on function public.save_kpi_month(uuid, uuid, date, int, date, jsonb) from public, anon;
grant execute on function public.save_kpi_month(uuid, uuid, date, int, date, jsonb) to authenticated;

create function public.save_payslip(p_business_id uuid, p_user_id uuid, p_period date, p_fixed numeric, p_achievement numeric, p_allowance numeric,
                                    p_commission numeric, p_bonus numeric, p_nssf numeric, p_tax numeric, p_paid_on date, p_publish boolean)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  perform private.check_owner_target(p_business_id, p_user_id);
  insert into public.payslips (business_id, user_id, period, fixed_salary, achievement_salary, allowance, commission, bonus, nssf, tax, paid_on, status)
  values (p_business_id, p_user_id, p_period, coalesce(p_fixed, 0), coalesce(p_achievement, 0), coalesce(p_allowance, 0), coalesce(p_commission, 0),
          coalesce(p_bonus, 0), coalesce(p_nssf, 0), coalesce(p_tax, 0), p_paid_on, case when p_publish then 'published' else 'draft' end)
  on conflict (business_id, user_id, period) do update
    set fixed_salary = excluded.fixed_salary, achievement_salary = excluded.achievement_salary, allowance = excluded.allowance,
        commission = excluded.commission, bonus = excluded.bonus, nssf = excluded.nssf, tax = excluded.tax, paid_on = excluded.paid_on, status = excluded.status
  returning id into v_id;
  return v_id;
end $$;
revoke all on function public.save_payslip(uuid, uuid, date, numeric, numeric, numeric, numeric, numeric, numeric, numeric, date, boolean) from public, anon;
grant execute on function public.save_payslip(uuid, uuid, date, numeric, numeric, numeric, numeric, numeric, numeric, numeric, date, boolean) to authenticated;

create function public.give_reward(p_business_id uuid, p_user_id uuid, p_kind text, p_title text, p_summary text, p_body text, p_from_name text, p_given_on date)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  perform private.check_owner_target(p_business_id, p_user_id);
  insert into public.rewards (business_id, user_id, kind, title, summary, body, from_name, given_on)
  values (p_business_id, p_user_id, p_kind, p_title, coalesce(p_summary, ''), coalesce(p_body, ''), coalesce(p_from_name, ''), coalesce(p_given_on, current_date))
  returning id into v_id;
  return v_id;
end $$;
revoke all on function public.give_reward(uuid, uuid, text, text, text, text, text, date) from public, anon;
grant execute on function public.give_reward(uuid, uuid, text, text, text, text, text, date) to authenticated;

-- You mark your own reward as read when you open it.
create function public.read_reward(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.rewards set read_at = coalesce(read_at, now()) where id = p_id and user_id = (select auth.uid());
end $$;
revoke all on function public.read_reward(uuid) from public, anon;
grant execute on function public.read_reward(uuid) to authenticated;
