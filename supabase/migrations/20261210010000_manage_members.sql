-- Users & roles, chunk 6: the owner manages one person: details, status and access overrides.
-- Suspended and discharged people stop being able to open the business.

alter table public.business_members
  add column status_reason     text not null default '' check (length(status_reason) <= 200),
  add column status_changed_at timestamptz;

-- Only active members count as members from here on (the owner is always active).
create or replace function private.is_business_member(p_business_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.business_members m
                 where m.business_id = p_business_id and m.user_id = (select auth.uid()) and m.status = 'active');
$$;

-- Loads the person the owner is changing. The owner (you) can't be changed here.
create function private.manageable_member(p_business uuid, p_user uuid) returns public.business_members
language plpgsql stable security definer set search_path = '' as $$
declare
  v_m public.business_members;
begin
  perform private.require_owner(p_business);
  select * into v_m from public.business_members where business_id = p_business and user_id = p_user;
  if not found then raise exception 'No such person in this business' using errcode = 'no_data_found'; end if;
  if v_m.role = 'owner' or v_m.user_id = (select auth.uid()) then
    raise exception 'The owner can''t be changed here' using errcode = 'check_violation';
  end if;
  return v_m;
end $$;
revoke all on function private.manageable_member(uuid, uuid) from public, anon, authenticated;

create function public.update_member(p_business_id uuid, p_user_id uuid, p_position text, p_department text, p_role_key text)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.manageable_member(p_business_id, p_user_id);
  if p_role_key = 'owner' then raise exception 'There is one owner per business' using errcode = 'check_violation'; end if;
  if not exists (select 1 from public.business_roles where business_id = p_business_id and key = p_role_key) then
    raise exception 'That role does not exist' using errcode = 'check_violation';
  end if;
  update public.business_members
     set "position" = left(btrim(coalesce(p_position, '')), 80), department = left(btrim(coalesce(p_department, '')), 80), role = p_role_key
   where business_id = p_business_id and user_id = p_user_id;
end $$;

create function public.set_member_status(p_business_id uuid, p_user_id uuid, p_status public.member_status, p_reason text)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_m public.business_members := private.manageable_member(p_business_id, p_user_id);
begin
  if v_m.status = p_status then raise exception 'They already have this status' using errcode = 'check_violation'; end if;
  update public.business_members
     set status = p_status,
         status_reason = case when p_status = 'active' then '' else left(btrim(coalesce(p_reason, '')), 200) end,
         status_changed_at = now()
   where business_id = p_business_id and user_id = p_user_id;
end $$;

-- One row of the access table for one person: replaces the role's row for that app.
create function public.set_member_permission(p_business_id uuid, p_user_id uuid, p_app text,
  p_view public.access_scope, p_create public.access_scope, p_edit public.access_scope, p_delete public.access_scope)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.manageable_member(p_business_id, p_user_id);
  if p_app = 'users' then raise exception 'Users & roles is for the owner only' using errcode = 'check_violation'; end if;
  if not private.is_app_key(p_app) then raise exception 'That app does not exist' using errcode = 'check_violation'; end if;
  if private.scope_rank(p_create) > private.scope_rank(p_view) or private.scope_rank(p_edit) > private.scope_rank(p_view)
     or private.scope_rank(p_delete) > private.scope_rank(p_view) then
    raise exception 'Create, Modified and Delete can''t go further than View' using errcode = 'check_violation';
  end if;
  if private.is_admin_app(p_app) and (p_view not in ('none', 'all') or p_create not in ('none', 'all')
     or p_edit not in ('none', 'all') or p_delete not in ('none', 'all')) then
    raise exception 'This app is None or All only' using errcode = 'check_violation';
  end if;
  insert into public.member_permissions (business_id, user_id, app_key, can_view, can_create, can_edit, can_delete)
  values (p_business_id, p_user_id, p_app, p_view, p_create, p_edit, p_delete)
  on conflict (business_id, user_id, app_key) do update
    set can_view = excluded.can_view, can_create = excluded.can_create, can_edit = excluded.can_edit, can_delete = excluded.can_delete;
end $$;

-- Back to the role's default: one app, or all apps when p_app is null.
create function public.clear_member_permission(p_business_id uuid, p_user_id uuid, p_app text)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.manageable_member(p_business_id, p_user_id);
  delete from public.member_permissions
   where business_id = p_business_id and user_id = p_user_id and (p_app is null or app_key = p_app);
end $$;

revoke all on function public.update_member(uuid, uuid, text, text, text), public.set_member_status(uuid, uuid, public.member_status, text),
                       public.set_member_permission(uuid, uuid, text, public.access_scope, public.access_scope, public.access_scope, public.access_scope),
                       public.clear_member_permission(uuid, uuid, text)
  from public, anon;
grant execute on function public.update_member(uuid, uuid, text, text, text), public.set_member_status(uuid, uuid, public.member_status, text),
                          public.set_member_permission(uuid, uuid, text, public.access_scope, public.access_scope, public.access_scope, public.access_scope),
                          public.clear_member_permission(uuid, uuid, text)
  to authenticated;
