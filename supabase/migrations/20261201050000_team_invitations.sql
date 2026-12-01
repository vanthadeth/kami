-- Users & roles, chunk 3: the owner creates, renews and revokes invitations.
-- A link invitation works once and lasts 7 days; only a hash of the link code is stored,
-- so the code is shown once, when the link is made or renewed. A KAMI ID invitation is a
-- request to someone who already has a KAMI ID. No email is sent.

create function private.invite_hash(p_token text) returns text
language sql immutable as $$ select encode(sha256(convert_to(p_token, 'utf8')), 'hex') $$;

create function private.new_invite_token() returns text
language sql volatile as $$ select replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '') $$;

create function private.require_owner(p_business uuid) returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not (select private.is_business_owner(p_business)) then
    raise exception 'Only the owner can do this' using errcode = 'insufficient_privilege';
  end if;
end $$;
revoke all on function private.require_owner(uuid) from public, anon, authenticated;

-- Returns the link code (shown once).
create function public.create_invite_link(p_business_id uuid, p_name text, p_position text, p_department text, p_role_key text)
returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_token text := private.new_invite_token();
begin
  perform private.require_owner(p_business_id);
  if p_role_key = 'owner' then raise exception 'There is one owner per business' using errcode = 'check_violation'; end if;
  if length(btrim(coalesce(p_name, ''))) = 0 then raise exception 'Enter a name' using errcode = 'check_violation'; end if;
  if length(btrim(coalesce(p_position, ''))) = 0 then raise exception 'Enter a position' using errcode = 'check_violation'; end if;
  if not exists (select 1 from public.business_roles where business_id = p_business_id and key = p_role_key) then
    raise exception 'That role does not exist' using errcode = 'check_violation';
  end if;
  insert into public.business_invitations (business_id, kind, token_hash, invitee_name, position, department, role_key, expires_at, created_by)
  values (p_business_id, 'link', private.invite_hash(v_token), btrim(p_name), btrim(p_position), btrim(coalesce(p_department, '')),
          p_role_key, now() + interval '7 days', (select auth.uid()));
  return v_token;
end $$;

-- Asks someone who already has a KAMI ID to join.
create function public.create_kami_id_invite(p_business_id uuid, p_kami_id text, p_role_key text)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_id text := upper(btrim(coalesce(p_kami_id, '')));
  v_user uuid;
  v_inv uuid;
begin
  perform private.require_owner(p_business_id);
  if v_id !~ '^[A-Z0-9]{10}$' then raise exception 'A KAMI ID has 10 letters or numbers' using errcode = 'check_violation'; end if;
  if p_role_key = 'owner' then raise exception 'There is one owner per business' using errcode = 'check_violation'; end if;
  if not exists (select 1 from public.business_roles where business_id = p_business_id and key = p_role_key) then
    raise exception 'That role does not exist' using errcode = 'check_violation';
  end if;
  select user_id into v_user from public.user_profiles where kami_id = v_id;
  if v_user is null then raise exception 'No one has that KAMI ID' using errcode = 'no_data_found'; end if;
  if exists (select 1 from public.business_members where business_id = p_business_id and user_id = v_user) then
    raise exception 'They are already in this business' using errcode = 'unique_violation';
  end if;
  if exists (select 1 from public.business_invitations where business_id = p_business_id and kind = 'kami_id' and kami_id = v_id and state = 'pending') then
    raise exception 'You already asked them' using errcode = 'unique_violation';
  end if;
  insert into public.business_invitations (business_id, kind, kami_id, role_key, created_by)
  values (p_business_id, 'kami_id', v_id, p_role_key, (select auth.uid()))
  returning id into v_inv;
  return v_inv;
end $$;

-- A fresh code and 7 more days for a link invitation (also works on an expired one).
create function public.renew_invite_link(p_invitation_id uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_inv public.business_invitations;
  v_token text := private.new_invite_token();
begin
  select * into v_inv from public.business_invitations where id = p_invitation_id;
  if not found then raise exception 'No such invitation' using errcode = 'no_data_found'; end if;
  perform private.require_owner(v_inv.business_id);
  if v_inv.kind <> 'link' or v_inv.state <> 'pending' then
    raise exception 'Only a pending link can be renewed' using errcode = 'check_violation';
  end if;
  update public.business_invitations set token_hash = private.invite_hash(v_token), expires_at = now() + interval '7 days'
   where id = p_invitation_id;
  return v_token;
end $$;

create function public.revoke_invitation(p_invitation_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_business uuid;
begin
  select business_id into v_business from public.business_invitations where id = p_invitation_id and state = 'pending';
  if v_business is null then raise exception 'No pending invitation' using errcode = 'no_data_found'; end if;
  perform private.require_owner(v_business);
  update public.business_invitations set state = 'revoked' where id = p_invitation_id;
end $$;

revoke all on function public.create_invite_link(uuid, text, text, text, text),
                       public.create_kami_id_invite(uuid, text, text),
                       public.renew_invite_link(uuid), public.revoke_invitation(uuid) from public, anon;
grant execute on function public.create_invite_link(uuid, text, text, text, text),
                          public.create_kami_id_invite(uuid, text, text),
                          public.renew_invite_link(uuid), public.revoke_invitation(uuid) to authenticated;
