-- KAMI core, chunk 1: businesses, their owner, and create_business().
-- A business always starts on the "free_90" plan (trial). Status lives on its subscription.
-- Staff with biz.view (and two-factor) can read every business; everyone else sees only theirs.

create table public.businesses (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (length(btrim(name)) between 1 and 120),
  owner_user_id uuid not null references auth.users (id) on delete restrict,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index businesses_owner_idx on public.businesses (owner_user_id);

create table public.business_members (
  business_id uuid not null references public.businesses (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  role        text not null default 'owner' check (role in ('owner')),  -- more roles come with the team feature
  created_at  timestamptz not null default now(),
  primary key (business_id, user_id)
);
create index business_members_user_idx on public.business_members (user_id);

create trigger businesses_updated_at before update on public.businesses
  for each row execute function private.set_updated_at();

-- The two tables that waited for businesses.
alter table public.subscriptions
  add constraint subscriptions_business_fk foreign key (business_id) references public.businesses (id) on delete restrict;
alter table public.platform_audit_log
  add constraint platform_audit_log_business_fk foreign key (business_id) references public.businesses (id) on delete set null;

-- Is the signed-in user a member of this business? (security definer: avoids policy recursion)
create or replace function private.is_business_member(p_business_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.business_members m
                 where m.business_id = p_business_id and m.user_id = (select auth.uid()));
$$;
revoke all on function private.is_business_member(uuid) from public;
grant execute on function private.is_business_member(uuid) to authenticated, service_role;

-- Creates a business for the signed-in user: the business, the owner row and a free_90 subscription.
create or replace function public.create_business(p_name text)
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
  insert into public.businesses (name, owner_user_id) values (btrim(p_name), v_user) returning id into v_id;
  insert into public.business_members (business_id, user_id, role) values (v_id, v_user, 'owner');
  insert into public.subscriptions (business_id, plan_id, status) values (v_id, v_plan, 'trialing');
  perform set_config('kami.audit_reason', '', true);
  return v_id;
end;
$$;
revoke all on function public.create_business(text) from public, anon;
grant execute on function public.create_business(text) to authenticated;

-- Row level security -----------------------------------------------------------------------
alter table public.businesses        enable row level security;
alter table public.business_members  enable row level security;
revoke all on public.businesses, public.business_members from anon, authenticated;
grant select on public.businesses, public.business_members to authenticated;  -- writes go through functions

create policy "members and staff read businesses" on public.businesses
  for select to authenticated
  using ((select private.is_business_member(id)) or (select private.has_platform_permission('biz.view')));

create policy "own membership or staff reads members" on public.business_members
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.has_platform_permission('biz.view')));

-- The owner can see their own subscription (read only).
create policy "members read their subscription" on public.subscriptions
  for select to authenticated using ((select private.is_business_member(business_id)));
