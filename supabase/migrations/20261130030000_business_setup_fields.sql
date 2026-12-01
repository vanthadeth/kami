-- Create-business wizard: a business now stores its type, time zone and main currency.
-- The main currency is locked once the business exists (the wizard tells the owner so).

alter table public.businesses
  add column business_type text not null default 'other'
    check (business_type in ('food', 'retail', 'beauty', 'service', 'wholesale', 'other')),
  add column time_zone text not null default 'Asia/Phnom_Penh'
    check (time_zone in ('Asia/Phnom_Penh', 'Asia/Bangkok', 'Asia/Ho_Chi_Minh', 'Asia/Singapore', 'Asia/Shanghai')),
  add column currency text not null default 'USD'
    check (currency ~ '^[A-Z]{3}$');

create or replace function private.lock_business_currency()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.currency is distinct from old.currency then
    raise exception 'The main currency cannot be changed' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
create trigger businesses_lock_currency before update on public.businesses
  for each row execute function private.lock_business_currency();

-- Same function as before, with three optional extras (old one-argument calls keep working).
drop function public.create_business(text);
create or replace function public.create_business(
  p_name text,
  p_type text default 'other',
  p_time_zone text default 'Asia/Phnom_Penh',
  p_currency text default 'USD'
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_id   uuid;
  v_plan uuid;
begin
  if v_user is null then
    raise exception 'Sign in to create a business' using errcode = 'insufficient_privilege';
  end if;
  if p_name is null or length(btrim(p_name)) = 0 then
    raise exception 'A business needs a name' using errcode = 'check_violation';
  end if;
  select id into v_plan from public.plans where key = 'free_90' and status = 'active';
  if v_plan is null then
    raise exception 'The starting plan is not available' using errcode = 'check_violation';
  end if;

  perform set_config('kami.audit_reason', 'Business created by its owner', true);
  insert into public.businesses (name, owner_user_id, business_type, time_zone, currency)
    values (btrim(p_name), v_user, p_type, p_time_zone, p_currency) returning id into v_id;
  insert into public.business_members (business_id, user_id, role) values (v_id, v_user, 'owner');
  insert into public.subscriptions (business_id, plan_id, status) values (v_id, v_plan, 'trialing');
  perform set_config('kami.audit_reason', '', true);
  return v_id;
end;
$$;
revoke all on function public.create_business(text, text, text, text) from public, anon;
grant execute on function public.create_business(text, text, text, text) to authenticated;
