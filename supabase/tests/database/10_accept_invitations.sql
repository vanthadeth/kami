-- Joining with an invite link or a KAMI ID request.
begin;
select plan(13);

insert into auth.users (id) values
  ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002'),
  ('00000000-0000-0000-0000-000000000003'), ('00000000-0000-0000-0000-000000000004');
create function pg_temp.login(p_user text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_user, 'aal', 'aal1', 'role', 'authenticated')::text, true);
$$;
grant execute on function pg_temp.login(text) to authenticated;
create temp table t (k text primary key, v text);
grant all on t to authenticated;
update public.user_profiles set kami_id = 'ABCDEFGH23' where user_id = '00000000-0000-0000-0000-000000000003';

select pg_temp.login('00000000-0000-0000-0000-000000000001');
set local role authenticated;
select public.create_business('Test Bakery');
select public.create_position((select id from public.businesses), 'Baker');
insert into t select 'tok', public.create_invite_link((select id from public.businesses), 'Lina Meas', 'Baker', 'Kitchen', 'staff');
select public.create_kami_id_invite((select id from public.businesses), 'ABCDEFGH23', 'manager');
reset role;

-- Link: preview then accept as someone else
select pg_temp.login('00000000-0000-0000-0000-000000000002');
set local role authenticated;
select is((select business_name from public.preview_invite_link((select v from t where k = 'tok'))), 'Test Bakery', 'the invitee can preview the link');
select is((select count(*)::int from public.preview_invite_link('not-a-real-code')), 0, 'a wrong code shows nothing');
select lives_ok($$select public.accept_invite_link((select v from t where k = 'tok'))$$, 'the link can be accepted');
reset role;
select is((select role || '/' || position || '/' || department from public.business_members where user_id = '00000000-0000-0000-0000-000000000002'),
  'staff/Baker/Kitchen', 'they join with the invited role, position and department');
select is((select display_name from public.user_profiles where user_id = '00000000-0000-0000-0000-000000000002'), 'Lina Meas', 'the invited name is kept');

select pg_temp.login('00000000-0000-0000-0000-000000000004');
set local role authenticated;
select throws_like($$select public.accept_invite_link((select v from t where k = 'tok'))$$, '%expired or was already used%', 'a link works once');
reset role;

-- Expired link
select pg_temp.login('00000000-0000-0000-0000-000000000001');
set local role authenticated;
insert into t select 'tok2', public.create_invite_link((select id from public.businesses), 'Old', 'Baker', '', 'staff');
reset role;
update public.business_invitations set expires_at = now() - interval '1 day' where token_hash is not null and state = 'pending';
select pg_temp.login('00000000-0000-0000-0000-000000000004');
set local role authenticated;
select throws_like($$select public.accept_invite_link((select v from t where k = 'tok2'))$$, '%expired or was already used%', 'an expired link is refused');
reset role;

-- KAMI ID request: only that person sees and accepts it
select pg_temp.login('00000000-0000-0000-0000-000000000004');
set local role authenticated;
select is((select count(*)::int from public.my_invitations()), 0, 'other people do not see the request');
select throws_like($$select public.accept_kami_id_invite((select id from public.business_invitations where kind = 'kami_id'))$$, '%no longer available%', 'they cannot accept it');
reset role;
select pg_temp.login('00000000-0000-0000-0000-000000000003');
set local role authenticated;
select is((select count(*)::int from public.my_invitations()), 1, 'the KAMI ID owner sees the request');
select lives_ok($$select public.accept_kami_id_invite((select id from public.my_invitations()))$$, 'they can accept it');
reset role;
select is((select role from public.business_members where user_id = '00000000-0000-0000-0000-000000000003'), 'manager', 'they join as manager');
select is((select count(*)::int from public.business_invitations where kind = 'kami_id' and state = 'pending'), 0, 'the request is no longer pending');

select * from finish();
rollback;
