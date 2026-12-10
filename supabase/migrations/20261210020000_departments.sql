-- Users & roles, chunk 8: each business keeps its own list of departments.
-- A person's department stays a name on their row; the list is what Add user and Manage user pick from.
-- Renaming a department renames it for everyone who has it. Deleting is blocked while anyone has it.

create table public.business_departments (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  name        text not null check (length(btrim(name)) between 1 and 80),
  created_at  timestamptz not null default now()
);
create unique index business_departments_name_key on public.business_departments (business_id, lower(name));

alter table public.business_departments enable row level security;
revoke all on public.business_departments from anon, authenticated;
grant select on public.business_departments to authenticated;
create policy "members read departments" on public.business_departments
  for select to authenticated using ((select private.is_business_member(business_id)));

-- Every business starts with the four departments the app has always offered.
create function private.seed_business_departments(p_business uuid) returns void
language sql security definer set search_path = '' as $$
  insert into public.business_departments (business_id, name)
  select p_business, d from unnest(array['Front of house', 'Kitchen', 'Back office', 'Management']) as d
  on conflict do nothing;
$$;
revoke all on function private.seed_business_departments(uuid) from public, anon, authenticated;

create function private.seed_departments_for_new_business() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform private.seed_business_departments(new.id);
  return new;
end $$;
create trigger businesses_seed_departments after insert on public.businesses
  for each row execute function private.seed_departments_for_new_business();

-- Businesses that already exist: the defaults, plus any department a person or invitation already has.
select private.seed_business_departments(id) from public.businesses;
insert into public.business_departments (business_id, name)
select distinct on (business_id, lower(btrim(department))) business_id, btrim(department)
from (select business_id, department from public.business_members
      union all select business_id, department from public.business_invitations) x
where btrim(department) <> ''
on conflict do nothing;

create function public.create_department(p_business_id uuid, p_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := btrim(coalesce(p_name, ''));
  v_id uuid;
begin
  perform private.require_owner(p_business_id);
  if v_name = '' then raise exception 'Enter a name' using errcode = 'check_violation'; end if;
  if length(v_name) > 80 then raise exception 'Enter a shorter name' using errcode = 'check_violation'; end if;
  if exists (select 1 from public.business_departments where business_id = p_business_id and lower(name) = lower(v_name)) then
    raise exception 'A department with this name already exists' using errcode = 'unique_violation';
  end if;
  insert into public.business_departments (business_id, name) values (p_business_id, v_name) returning id into v_id;
  return v_id;
end $$;

create function public.rename_department(p_business_id uuid, p_id uuid, p_name text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := btrim(coalesce(p_name, ''));
  v_old text;
begin
  perform private.require_owner(p_business_id);
  select name into v_old from public.business_departments where id = p_id and business_id = p_business_id;
  if v_old is null then raise exception 'That department does not exist' using errcode = 'no_data_found'; end if;
  if v_name = '' then raise exception 'Enter a name' using errcode = 'check_violation'; end if;
  if length(v_name) > 80 then raise exception 'Enter a shorter name' using errcode = 'check_violation'; end if;
  if exists (select 1 from public.business_departments where business_id = p_business_id and lower(name) = lower(v_name) and id <> p_id) then
    raise exception 'A department with this name already exists' using errcode = 'unique_violation';
  end if;
  update public.business_departments set name = v_name where id = p_id;
  update public.business_members set department = v_name where business_id = p_business_id and lower(department) = lower(v_old);
  update public.business_invitations set department = v_name where business_id = p_business_id and lower(department) = lower(v_old);
end $$;

create function public.delete_department(p_business_id uuid, p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_old text;
begin
  perform private.require_owner(p_business_id);
  select name into v_old from public.business_departments where id = p_id and business_id = p_business_id;
  if v_old is null then raise exception 'That department does not exist' using errcode = 'no_data_found'; end if;
  if exists (select 1 from public.business_members where business_id = p_business_id and lower(department) = lower(v_old)) then
    raise exception 'Move the people in this department to another one first' using errcode = 'check_violation';
  end if;
  if exists (select 1 from public.business_invitations where business_id = p_business_id and state = 'pending' and lower(department) = lower(v_old)) then
    raise exception 'Cancel the pending invitations for this department first' using errcode = 'check_violation';
  end if;
  delete from public.business_departments where id = p_id;
end $$;

-- People can only be given a department from the list (a department they already have stays allowed).
create or replace function public.update_member(p_business_id uuid, p_user_id uuid, p_position text, p_department text, p_role_key text)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_m public.business_members := private.manageable_member(p_business_id, p_user_id);
  v_dept text := left(btrim(coalesce(p_department, '')), 80);
  v_canon text;
begin
  if p_role_key = 'owner' then raise exception 'There is one owner per business' using errcode = 'check_violation'; end if;
  if not exists (select 1 from public.business_roles where business_id = p_business_id and key = p_role_key) then
    raise exception 'That role does not exist' using errcode = 'check_violation';
  end if;
  if v_dept <> '' then
    select name into v_canon from public.business_departments where business_id = p_business_id and lower(name) = lower(v_dept);
    if v_canon is not null then v_dept := v_canon;
    elsif v_dept is distinct from v_m.department then raise exception 'That department does not exist' using errcode = 'check_violation';
    end if;
  end if;
  update public.business_members
     set "position" = left(btrim(coalesce(p_position, '')), 80), department = v_dept, role = p_role_key
   where business_id = p_business_id and user_id = p_user_id;
end $$;

create or replace function public.create_invite_link(p_business_id uuid, p_name text, p_position text, p_department text, p_role_key text)
returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_token text := private.new_invite_token();
  v_dept text := btrim(coalesce(p_department, ''));
  v_canon text;
begin
  perform private.require_owner(p_business_id);
  if p_role_key = 'owner' then raise exception 'There is one owner per business' using errcode = 'check_violation'; end if;
  if length(btrim(coalesce(p_name, ''))) = 0 then raise exception 'Enter a name' using errcode = 'check_violation'; end if;
  if length(btrim(coalesce(p_position, ''))) = 0 then raise exception 'Enter a position' using errcode = 'check_violation'; end if;
  if not exists (select 1 from public.business_roles where business_id = p_business_id and key = p_role_key) then
    raise exception 'That role does not exist' using errcode = 'check_violation';
  end if;
  if v_dept <> '' then
    select name into v_canon from public.business_departments where business_id = p_business_id and lower(name) = lower(v_dept);
    if v_canon is null then raise exception 'That department does not exist' using errcode = 'check_violation'; end if;
    v_dept := v_canon;
  end if;
  insert into public.business_invitations (business_id, kind, token_hash, invitee_name, position, department, role_key, expires_at, created_by)
  values (p_business_id, 'link', private.invite_hash(v_token), btrim(p_name), btrim(p_position), v_dept,
          p_role_key, now() + interval '7 days', (select auth.uid()));
  return v_token;
end $$;

revoke all on function public.create_department(uuid, text), public.rename_department(uuid, uuid, text), public.delete_department(uuid, uuid)
  from public, anon;
grant execute on function public.create_department(uuid, text), public.rename_department(uuid, uuid, text), public.delete_department(uuid, uuid)
  to authenticated;
