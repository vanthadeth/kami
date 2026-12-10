-- My profile: a phone number for each emergency contact.
-- A contact now needs a name, a relationship and a phone number (all three, or none).

alter table public.user_profiles
  add column emergency1_phone text,
  add column emergency2_phone text;

drop function public.update_my_profile(text, text, date, boolean, text, text, text, text);

create function public.update_my_profile(
  p_name text, p_gender text, p_dob date, p_dob_visible boolean,
  p_e1_name text, p_e1_rel text, p_e1_phone text,
  p_e2_name text, p_e2_rel text, p_e2_phone text
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_name text := btrim(coalesce(p_name, ''));
  v_gender text := nullif(btrim(coalesce(p_gender, '')), '');
  v_e1n text := btrim(coalesce(p_e1_name, ''));
  v_e1r text := btrim(coalesce(p_e1_rel, ''));
  v_e1p text := btrim(coalesce(p_e1_phone, ''));
  v_e2n text := btrim(coalesce(p_e2_name, ''));
  v_e2r text := btrim(coalesce(p_e2_rel, ''));
  v_e2p text := btrim(coalesce(p_e2_phone, ''));
begin
  if v_uid is null then raise exception 'Not signed in' using errcode = '42501'; end if;
  if v_name = '' then raise exception 'Enter your name' using errcode = 'check_violation'; end if;
  if length(v_name) > 80 then raise exception 'Enter a shorter name' using errcode = 'check_violation'; end if;
  if v_gender is not null and v_gender not in ('female', 'male', 'other', 'private') then
    raise exception 'Choose a gender from the list' using errcode = 'check_violation';
  end if;
  if p_dob is not null and (p_dob > current_date or p_dob < date '1900-01-01') then
    raise exception 'Enter a real date of birth' using errcode = 'check_violation';
  end if;
  if length(v_e1n) > 80 or length(v_e1r) > 40 or length(v_e2n) > 80 or length(v_e2r) > 40 then
    raise exception 'Enter a shorter name' using errcode = 'check_violation';
  end if;
  if (v_e1n = '') <> (v_e1r = '') or (v_e1n = '') <> (v_e1p = '')
     or (v_e2n = '') <> (v_e2r = '') or (v_e2n = '') <> (v_e2p = '') then
    raise exception 'Enter a name, relationship and phone number for each contact' using errcode = 'check_violation';
  end if;
  if (v_e1p <> '' and v_e1p !~ '^\+?[0-9][0-9 ()-]{5,19}$') or (v_e2p <> '' and v_e2p !~ '^\+?[0-9][0-9 ()-]{5,19}$') then
    raise exception 'Enter a real phone number' using errcode = 'check_violation';
  end if;
  update public.user_profiles
     set display_name = v_name, gender = v_gender, date_of_birth = p_dob, dob_visible = coalesce(p_dob_visible, false),
         emergency1_name = nullif(v_e1n, ''), emergency1_rel = nullif(v_e1r, ''), emergency1_phone = nullif(v_e1p, ''),
         emergency2_name = nullif(v_e2n, ''), emergency2_rel = nullif(v_e2r, ''), emergency2_phone = nullif(v_e2p, '')
   where user_id = v_uid;
end $$;

revoke all on function public.update_my_profile(text, text, date, boolean, text, text, text, text, text, text) from public, anon;
grant execute on function public.update_my_profile(text, text, date, boolean, text, text, text, text, text, text) to authenticated;
