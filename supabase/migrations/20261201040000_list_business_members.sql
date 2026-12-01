-- Users & roles, chunk 2: the owner's member list.
-- Names and sign-in times live in auth.users, which the app can't read, so the owner gets
-- them through this one function (owner only, own business only).

create function public.list_business_members(p_business_id uuid)
returns table (user_id uuid, display_name text, job_title text, department text, role text,
               status public.member_status, last_sign_in_at timestamptz, override_count int, joined_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not (select private.is_business_owner(p_business_id)) then
    raise exception 'Only the owner can see the team' using errcode = 'insufficient_privilege';
  end if;
  return query
  select m.user_id,
         coalesce(nullif(btrim(p.display_name), ''), nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''),
                  split_part(u.email, '@', 1), ''),
         m."position", m.department, m.role, m.status, u.last_sign_in_at,
         (select count(*)::int from public.member_permissions o
           where o.business_id = m.business_id and o.user_id = m.user_id),
         m.created_at
  from public.business_members m
  join auth.users u on u.id = m.user_id
  left join public.user_profiles p on p.user_id = m.user_id
  where m.business_id = p_business_id
  order by (m.role = 'owner') desc, m.created_at;
end $$;
revoke all on function public.list_business_members(uuid) from public, anon;
grant execute on function public.list_business_members(uuid) to authenticated;
