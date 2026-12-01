-- Users & roles, chunk 5: the owner creates, renames and deletes roles and sets what each role can do.
-- Owner is fixed. Manager and Staff are built in: their permissions can change, but they
-- can't be renamed or deleted. Custom roles can be renamed, and deleted when nobody has them.

create function private.role_key_for(p_business uuid, p_name text) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_base text := left(regexp_replace(lower(btrim(p_name)), '[^a-z0-9]+', '_', 'g'), 24);
  v_key text;
  v_n int := 1;
begin
  v_base := btrim(v_base, '_');
  if v_base !~ '^[a-z]' then v_base := 'role' || (case when v_base = '' then '' else '_' || v_base end); end if;
  v_key := v_base;
  while exists (select 1 from public.business_roles where business_id = p_business and key = v_key) or length(v_key) < 2 loop
    v_n := v_n + 1;
    v_key := left(v_base, 26) || '_' || v_n;
  end loop;
  return v_key;
end $$;
revoke all on function private.role_key_for(uuid, text) from public, anon, authenticated;

create function public.create_role(p_business_id uuid, p_name text, p_description text, p_from_key text)
returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := btrim(coalesce(p_name, ''));
  v_key text;
  v_id uuid;
  v_from uuid;
begin
  perform private.require_owner(p_business_id);
  if v_name = '' then raise exception 'Enter a role name' using errcode = 'check_violation'; end if;
  if exists (select 1 from public.business_roles where business_id = p_business_id and lower(name) = lower(v_name)) then
    raise exception 'A role with this name already exists' using errcode = 'unique_violation';
  end if;
  select id into v_from from public.business_roles where business_id = p_business_id and key = p_from_key;
  if v_from is null then raise exception 'That role does not exist' using errcode = 'check_violation'; end if;
  v_key := private.role_key_for(p_business_id, v_name);
  insert into public.business_roles (business_id, key, name, description, builtin)
  values (p_business_id, v_key, v_name, btrim(coalesce(p_description, '')), false) returning id into v_id;
  -- start with the permissions of the chosen role; the owner role's "Users & roles" stays off for everyone else
  insert into public.role_permissions (role_id, app_key, can_view, can_create, can_edit, can_delete)
  select v_id, app_key,
         case when app_key = 'users' then 'none' else can_view end,
         case when app_key = 'users' then 'none' else can_create end,
         case when app_key = 'users' then 'none' else can_edit end,
         case when app_key = 'users' then 'none' else can_delete end
  from public.role_permissions where role_id = v_from;
  return v_key;
end $$;

create function public.update_role(p_business_id uuid, p_key text, p_name text, p_description text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_role public.business_roles;
  v_name text := btrim(coalesce(p_name, ''));
begin
  perform private.require_owner(p_business_id);
  select * into v_role from public.business_roles where business_id = p_business_id and key = p_key;
  if not found then raise exception 'That role does not exist' using errcode = 'no_data_found'; end if;
  if v_role.builtin then raise exception 'Built-in roles can''t be renamed' using errcode = 'check_violation'; end if;
  if v_name = '' then raise exception 'Enter a role name' using errcode = 'check_violation'; end if;
  if exists (select 1 from public.business_roles where business_id = p_business_id and lower(name) = lower(v_name) and id <> v_role.id) then
    raise exception 'A role with this name already exists' using errcode = 'unique_violation';
  end if;
  update public.business_roles set name = v_name, description = btrim(coalesce(p_description, '')) where id = v_role.id;
end $$;

create function public.delete_role(p_business_id uuid, p_key text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_role public.business_roles;
  v_n int;
begin
  perform private.require_owner(p_business_id);
  select * into v_role from public.business_roles where business_id = p_business_id and key = p_key;
  if not found then raise exception 'That role does not exist' using errcode = 'no_data_found'; end if;
  if v_role.builtin then raise exception 'Built-in roles can''t be deleted' using errcode = 'check_violation'; end if;
  select count(*) into v_n from public.business_members where business_id = p_business_id and role = p_key;
  if v_n > 0 then raise exception 'Move the people with this role to another role first' using errcode = 'check_violation'; end if;
  if exists (select 1 from public.business_invitations where business_id = p_business_id and role_key = p_key and state = 'pending') then
    raise exception 'Cancel the pending invitations for this role first' using errcode = 'check_violation';
  end if;
  delete from public.business_invitations where business_id = p_business_id and role_key = p_key;
  delete from public.business_roles where id = v_role.id;
end $$;

-- One row of the permission table: what a role can do in one app.
create function public.set_role_permission(p_business_id uuid, p_key text, p_app text,
  p_view public.access_scope, p_create public.access_scope, p_edit public.access_scope, p_delete public.access_scope)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_role uuid;
begin
  perform private.require_owner(p_business_id);
  if p_key = 'owner' then raise exception 'The owner role is fixed' using errcode = 'check_violation'; end if;
  if p_app = 'users' then raise exception 'Users & roles is for the owner only' using errcode = 'check_violation'; end if;
  select id into v_role from public.business_roles where business_id = p_business_id and key = p_key;
  if v_role is null then raise exception 'That role does not exist' using errcode = 'no_data_found'; end if;
  if private.scope_rank(p_create) > private.scope_rank(p_view) or private.scope_rank(p_edit) > private.scope_rank(p_view)
     or private.scope_rank(p_delete) > private.scope_rank(p_view) then
    raise exception 'Create, Modified and Delete can''t go further than View' using errcode = 'check_violation';
  end if;
  insert into public.role_permissions (role_id, app_key, can_view, can_create, can_edit, can_delete)
  values (v_role, p_app, p_view, p_create, p_edit, p_delete)
  on conflict (role_id, app_key) do update
    set can_view = excluded.can_view, can_create = excluded.can_create, can_edit = excluded.can_edit, can_delete = excluded.can_delete;
end $$;

revoke all on function public.create_role(uuid, text, text, text), public.update_role(uuid, text, text, text),
                       public.delete_role(uuid, text), public.set_role_permission(uuid, text, text, public.access_scope, public.access_scope, public.access_scope, public.access_scope)
  from public, anon;
grant execute on function public.create_role(uuid, text, text, text), public.update_role(uuid, text, text, text),
                          public.delete_role(uuid, text), public.set_role_permission(uuid, text, text, public.access_scope, public.access_scope, public.access_scope, public.access_scope)
  to authenticated;
