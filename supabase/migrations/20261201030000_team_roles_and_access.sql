-- Users & roles, chunk 1: the data behind it.
-- Roles per business, per-app View/Create/Modified/Delete scopes, per-person overrides,
-- member position/department/status, invitations (single-use link or KAMI ID) and KAMI IDs.
-- Everything here is read-only for signed-in users; changes come from functions in later chunks.

create type public.access_scope as enum ('none', 'own', 'team', 'all');
create type public.member_status as enum ('active', 'suspended', 'discharged');
create type public.invite_kind as enum ('link', 'kami_id');
create type public.invite_state as enum ('pending', 'accepted', 'revoked');

create function private.scope_rank(s public.access_scope) returns int
language sql immutable as $$
  select case s when 'none' then 0 when 'own' then 1 when 'team' then 2 else 3 end;
$$;

-- The apps a role can be given access to. Admin apps are None or All only.
create function private.is_app_key(k text) returns boolean language sql immutable as $$
  select k in ('contacts', 'sales', 'inventory', 'employees', 'reports', 'users', 'settings', 'subscription');
$$;
create function private.is_admin_app(k text) returns boolean language sql immutable as $$
  select k in ('users', 'settings', 'subscription');
$$;

-- KAMI IDs: 10 letters/numbers a person shares so an owner can invite them without email.
create table public.user_profiles (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  kami_id      text not null unique check (kami_id ~ '^[A-Z0-9]{10}$'),
  display_name text,
  created_at   timestamptz not null default now()
);

create function private.new_kami_id() returns text
language plpgsql volatile set search_path = '' as $$
declare
  v_chars constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';  -- no 0/O/1/I
  v_id text;
begin
  loop
    v_id := '';
    for i in 1..10 loop
      v_id := v_id || substr(v_chars, 1 + floor(random() * length(v_chars))::int, 1);
    end loop;
    exit when not exists (select 1 from public.user_profiles where kami_id = v_id);
  end loop;
  return v_id;
end $$;

create function private.create_user_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.user_profiles (user_id, kami_id) values (new.id, private.new_kami_id())
  on conflict (user_id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created_profile after insert on auth.users
  for each row execute function private.create_user_profile();
insert into public.user_profiles (user_id, kami_id)
select id, private.new_kami_id() from auth.users on conflict (user_id) do nothing;

-- Roles ------------------------------------------------------------------------------------
create table public.business_roles (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  key         text not null check (key ~ '^[a-z][a-z0-9_]{1,30}$'),
  name        text not null check (length(btrim(name)) between 1 and 40),
  description text not null default '' check (length(description) <= 200),
  builtin     boolean not null default false,   -- owner, manager, staff: cannot be deleted
  created_at  timestamptz not null default now(),
  unique (business_id, key)
);

create table public.role_permissions (
  role_id  uuid not null references public.business_roles (id) on delete cascade,
  app_key  text not null check (private.is_app_key(app_key)),
  can_view   public.access_scope not null default 'none',
  can_create public.access_scope not null default 'none',
  can_edit   public.access_scope not null default 'none',
  can_delete public.access_scope not null default 'none',
  primary key (role_id, app_key),
  -- Create, Modified and Delete can't reach further than View
  check (private.scope_rank(can_create) <= private.scope_rank(can_view)
     and private.scope_rank(can_edit)   <= private.scope_rank(can_view)
     and private.scope_rank(can_delete) <= private.scope_rank(can_view)),
  check (not private.is_admin_app(app_key)
     or (can_view in ('none', 'all') and can_create in ('none', 'all') and can_edit in ('none', 'all') and can_delete in ('none', 'all')))
);

-- Members -----------------------------------------------------------------------------------
alter table public.business_members drop constraint business_members_role_check;
alter table public.business_members
  add column position   text not null default '' check (length(position) <= 80),
  add column department text not null default '' check (length(department) <= 80),
  add column status     public.member_status not null default 'active';

-- Per-person override of the role, per app (replaces the role's row for that app).
create table public.member_permissions (
  business_id uuid not null,
  user_id     uuid not null,
  app_key     text not null check (private.is_app_key(app_key)),
  can_view   public.access_scope not null default 'none',
  can_create public.access_scope not null default 'none',
  can_edit   public.access_scope not null default 'none',
  can_delete public.access_scope not null default 'none',
  primary key (business_id, user_id, app_key),
  foreign key (business_id, user_id) references public.business_members (business_id, user_id) on delete cascade,
  check (private.scope_rank(can_create) <= private.scope_rank(can_view)
     and private.scope_rank(can_edit)   <= private.scope_rank(can_view)
     and private.scope_rank(can_delete) <= private.scope_rank(can_view)),
  check (not private.is_admin_app(app_key)
     or (can_view in ('none', 'all') and can_create in ('none', 'all') and can_edit in ('none', 'all') and can_delete in ('none', 'all')))
);

-- Invitations: a single-use link (stored as a hash) or a request to a KAMI ID. No email.
create table public.business_invitations (
  id           uuid primary key default gen_random_uuid(),
  business_id  uuid not null references public.businesses (id) on delete cascade,
  kind         public.invite_kind not null,
  token_hash   text unique,
  kami_id      text check (kami_id ~ '^[A-Z0-9]{10}$'),
  invitee_name text not null default '' check (length(invitee_name) <= 80),
  position     text not null default '' check (length(position) <= 80),
  department   text not null default '' check (length(department) <= 80),
  role_key     text not null,
  state        public.invite_state not null default 'pending',
  expires_at   timestamptz,
  created_by   uuid references auth.users (id) on delete set null,
  created_at   timestamptz not null default now(),
  accepted_by  uuid references auth.users (id) on delete set null,
  accepted_at  timestamptz,
  foreign key (business_id, role_key) references public.business_roles (business_id, key) on update cascade,
  check ((kind = 'link' and token_hash is not null and expires_at is not null)
      or (kind = 'kami_id' and kami_id is not null)),
  check (role_key <> 'owner')   -- there is one owner per business
);
create index business_invitations_business_idx on public.business_invitations (business_id, state);

-- Starting roles ----------------------------------------------------------------------------
create function private.seed_business_roles(p_business uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_owner uuid; v_manager uuid; v_staff uuid;
begin
  insert into public.business_roles (business_id, key, name, description, builtin) values
    (p_business, 'owner',   'Owner',   'Full control: users, settings and subscription. One per business.', true),
    (p_business, 'manager', 'Manager', 'Runs day-to-day work, including employees and reports.', true),
    (p_business, 'staff',   'Staff',   'Daily work only: contacts, sales and inventory.', true)
  on conflict (business_id, key) do nothing;
  select id into v_owner   from public.business_roles where business_id = p_business and key = 'owner';
  select id into v_manager from public.business_roles where business_id = p_business and key = 'manager';
  select id into v_staff   from public.business_roles where business_id = p_business and key = 'staff';

  insert into public.role_permissions (role_id, app_key, can_view, can_create, can_edit, can_delete)
  select v_owner, a, 'all', 'all', 'all', 'all'
  from unnest(array['contacts','sales','inventory','employees','reports','users','settings','subscription']) a
  on conflict do nothing;

  insert into public.role_permissions (role_id, app_key, can_view, can_create, can_edit, can_delete) values
    (v_manager, 'contacts',     'all', 'all', 'all', 'all'),
    (v_manager, 'sales',        'all', 'all', 'all', 'all'),
    (v_manager, 'inventory',    'all', 'all', 'all', 'all'),
    (v_manager, 'employees',    'all', 'all', 'all', 'none'),
    (v_manager, 'reports',      'all', 'none', 'none', 'none'),
    (v_manager, 'users',        'none', 'none', 'none', 'none'),
    (v_manager, 'settings',     'none', 'none', 'none', 'none'),
    (v_manager, 'subscription', 'all', 'none', 'none', 'none'),
    (v_staff, 'contacts',     'team', 'own', 'own', 'none'),
    (v_staff, 'sales',        'own', 'own', 'own', 'none'),
    (v_staff, 'inventory',    'team', 'none', 'none', 'none'),
    (v_staff, 'employees',    'none', 'none', 'none', 'none'),
    (v_staff, 'reports',      'none', 'none', 'none', 'none'),
    (v_staff, 'users',        'none', 'none', 'none', 'none'),
    (v_staff, 'settings',     'none', 'none', 'none', 'none'),
    (v_staff, 'subscription', 'none', 'none', 'none', 'none')
  on conflict do nothing;
end $$;
revoke all on function private.seed_business_roles(uuid) from public, anon, authenticated;

create function private.seed_roles_for_new_business() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform private.seed_business_roles(new.id);
  return new;
end $$;
create trigger businesses_seed_roles after insert on public.businesses
  for each row execute function private.seed_roles_for_new_business();

-- Businesses that already exist get their roles too, then members must name a real role.
select private.seed_business_roles(id) from public.businesses;
alter table public.business_members
  add constraint business_members_role_fk foreign key (business_id, role)
  references public.business_roles (business_id, key) on update cascade;

-- Access checks -----------------------------------------------------------------------------
create function private.is_business_owner(p_business_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.business_members m
                 where m.business_id = p_business_id and m.user_id = (select auth.uid())
                   and m.role = 'owner' and m.status = 'active');
$$;
revoke all on function private.is_business_owner(uuid) from public;
grant execute on function private.is_business_owner(uuid) to authenticated, service_role;

-- What the signed-in person can do in a business: their override for an app when they
-- have one, otherwise their role's row. Suspended or discharged members get nothing.
create function public.my_access(p_business_id uuid)
returns table (app_key text, can_view public.access_scope, can_create public.access_scope,
               can_edit public.access_scope, can_delete public.access_scope)
language sql stable security definer set search_path = '' as $$
  select coalesce(o.app_key, rp.app_key),
         coalesce(o.can_view, rp.can_view), coalesce(o.can_create, rp.can_create),
         coalesce(o.can_edit, rp.can_edit), coalesce(o.can_delete, rp.can_delete)
  from public.business_members m
  join public.business_roles r on r.business_id = m.business_id and r.key = m.role
  join public.role_permissions rp on rp.role_id = r.id
  left join public.member_permissions o
         on o.business_id = m.business_id and o.user_id = m.user_id and o.app_key = rp.app_key
  where m.business_id = p_business_id and m.user_id = (select auth.uid()) and m.status = 'active';
$$;
revoke all on function public.my_access(uuid) from public, anon;
grant execute on function public.my_access(uuid) to authenticated;

-- Row level security -------------------------------------------------------------------------
alter table public.user_profiles        enable row level security;
alter table public.business_roles       enable row level security;
alter table public.role_permissions     enable row level security;
alter table public.member_permissions   enable row level security;
alter table public.business_invitations enable row level security;
revoke all on public.user_profiles, public.business_roles, public.role_permissions,
              public.member_permissions, public.business_invitations from anon, authenticated;
grant select on public.user_profiles, public.business_roles, public.role_permissions,
                public.member_permissions, public.business_invitations to authenticated;

create policy "own profile" on public.user_profiles
  for select to authenticated using (user_id = (select auth.uid()));
create policy "members read roles" on public.business_roles
  for select to authenticated using ((select private.is_business_member(business_id)));
create policy "members read role permissions" on public.role_permissions
  for select to authenticated using (exists (
    select 1 from public.business_roles r
    where r.id = role_id and (select private.is_business_member(r.business_id))));
create policy "own or owner reads overrides" on public.member_permissions
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_business_owner(business_id)));
create policy "owner reads invitations" on public.business_invitations
  for select to authenticated using ((select private.is_business_owner(business_id)));
create policy "owner reads all members" on public.business_members
  for select to authenticated using ((select private.is_business_owner(business_id)));
