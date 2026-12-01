-- Users & roles, chunk 4: the person invited joins.
-- A signed-in person can look at an invite link, then accept it (it works once and expires
-- after 7 days), or see, accept or decline requests sent to their KAMI ID.

revoke all on function private.invite_hash(text), private.new_invite_token() from public, anon, authenticated;

-- What the invitee sees before accepting. Nothing comes back for a link that is wrong, used or expired.
create function public.preview_invite_link(p_token text)
returns table (business_name text, role_key text, role_name text, invitee_name text, job_title text,
               department text, expires_at timestamptz, already_member boolean)
language sql stable security definer set search_path = '' as $$
  select b.name, i.role_key, r.name, i.invitee_name, i.position, i.department, i.expires_at,
         exists (select 1 from public.business_members m where m.business_id = i.business_id and m.user_id = (select auth.uid()))
  from public.business_invitations i
  join public.businesses b on b.id = i.business_id
  join public.business_roles r on r.business_id = i.business_id and r.key = i.role_key
  where (select auth.uid()) is not null
    and i.kind = 'link' and i.state = 'pending' and i.expires_at > now()
    and i.token_hash = private.invite_hash(p_token);
$$;

create function private.join_business(p_business uuid, p_user uuid, p_role text, p_position text, p_department text, p_name text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.business_members where business_id = p_business and user_id = p_user) then
    raise exception 'You are already in this business' using errcode = 'unique_violation';
  end if;
  insert into public.business_members (business_id, user_id, role, position, department, status)
  values (p_business, p_user, p_role, coalesce(p_position, ''), coalesce(p_department, ''), 'active');
  if length(btrim(coalesce(p_name, ''))) > 0 then
    update public.user_profiles set display_name = btrim(p_name) where user_id = p_user and display_name is null;
  end if;
end $$;
revoke all on function private.join_business(uuid, uuid, text, text, text, text) from public, anon, authenticated;

create function public.accept_invite_link(p_token text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := (select auth.uid());
  v_inv public.business_invitations;
begin
  if v_user is null then raise exception 'Sign in first' using errcode = 'insufficient_privilege'; end if;
  select * into v_inv from public.business_invitations
   where kind = 'link' and state = 'pending' and expires_at > now() and token_hash = private.invite_hash(p_token)
   for update;
  if not found then raise exception 'This link has expired or was already used' using errcode = 'no_data_found'; end if;
  perform private.join_business(v_inv.business_id, v_user, v_inv.role_key, v_inv.position, v_inv.department, v_inv.invitee_name);
  update public.business_invitations set state = 'accepted', accepted_by = v_user, accepted_at = now() where id = v_inv.id;
  return v_inv.business_id;
end $$;

-- Requests sent to my KAMI ID.
create function public.my_invitations()
returns table (id uuid, business_id uuid, business_name text, role_key text, role_name text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select i.id, i.business_id, b.name, i.role_key, r.name, i.created_at
  from public.business_invitations i
  join public.user_profiles p on p.kami_id = i.kami_id and p.user_id = (select auth.uid())
  join public.businesses b on b.id = i.business_id
  join public.business_roles r on r.business_id = i.business_id and r.key = i.role_key
  where i.kind = 'kami_id' and i.state = 'pending'
  order by i.created_at desc;
$$;

create function public.accept_kami_id_invite(p_invitation_id uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := (select auth.uid());
  v_inv public.business_invitations;
begin
  select i.* into v_inv from public.business_invitations i
    join public.user_profiles p on p.kami_id = i.kami_id and p.user_id = v_user
   where i.id = p_invitation_id and i.kind = 'kami_id' and i.state = 'pending'
   for update of i;
  if not found then raise exception 'This request is no longer available' using errcode = 'no_data_found'; end if;
  perform private.join_business(v_inv.business_id, v_user, v_inv.role_key, v_inv.position, v_inv.department, null);
  update public.business_invitations set state = 'accepted', accepted_by = v_user, accepted_at = now() where id = v_inv.id;
  return v_inv.business_id;
end $$;

create function public.decline_kami_id_invite(p_invitation_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := (select auth.uid());
begin
  update public.business_invitations i set state = 'revoked'
   from public.user_profiles p
   where i.id = p_invitation_id and i.kind = 'kami_id' and i.state = 'pending'
     and p.kami_id = i.kami_id and p.user_id = v_user;
  if not found then raise exception 'This request is no longer available' using errcode = 'no_data_found'; end if;
end $$;

revoke all on function public.preview_invite_link(text), public.accept_invite_link(text), public.my_invitations(),
                       public.accept_kami_id_invite(uuid), public.decline_kami_id_invite(uuid) from public, anon;
grant execute on function public.preview_invite_link(text), public.accept_invite_link(text), public.my_invitations(),
                          public.accept_kami_id_invite(uuid), public.decline_kami_id_invite(uuid) to authenticated;
