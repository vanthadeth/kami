-- Owners create, renew and revoke invitations; nobody else can.
begin;
select plan(13);

insert into auth.users (id) values
  ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002'),
  ('00000000-0000-0000-0000-000000000003');
create function pg_temp.login(p_user text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_user, 'aal', 'aal1', 'role', 'authenticated')::text, true);
$$;
grant execute on function pg_temp.login(text) to authenticated;
create temp table t (k text primary key, v text);
grant all on t to authenticated;

select pg_temp.login('00000000-0000-0000-0000-000000000001');
set local role authenticated;
select public.create_business('Test Bakery');
select public.create_position((select id from public.businesses), 'Baker');
reset role;
insert into public.business_members (business_id, user_id, role)
select id, '00000000-0000-0000-0000-000000000002', 'staff' from public.businesses;
update public.user_profiles set kami_id = 'ABCDEFGH23' where user_id = '00000000-0000-0000-0000-000000000003';
update public.user_profiles set kami_id = 'ZZZZZZZZ22' where user_id = '00000000-0000-0000-0000-000000000002';

select pg_temp.login('00000000-0000-0000-0000-000000000001');
set local role authenticated;
insert into t select 'tok', public.create_invite_link((select id from public.businesses), 'Lina Meas', 'Baker', 'Kitchen', 'staff');
select is((select length(v) from t where k = 'tok'), 64, 'owner gets a link code');
select is((select count(*)::int from public.business_invitations where kind = 'link' and state = 'pending'), 1, 'the link invitation is pending');
select ok((select token_hash <> (select v from t where k = 'tok') from public.business_invitations where kind = 'link'), 'only a hash of the code is stored');
select throws_like($$select public.create_invite_link((select id from public.businesses), 'X', 'Y', '', 'owner')$$, '%one owner%', 'cannot invite an owner');
select throws_like($$select public.create_invite_link((select id from public.businesses), ' ', 'Y', '', 'staff')$$, '%Enter a name%', 'a name is required');
select lives_ok($$select public.create_kami_id_invite((select id from public.businesses), 'abcdefgh23', 'manager')$$, 'owner can ask a KAMI ID');
select throws_like($$select public.create_kami_id_invite((select id from public.businesses), 'ABCDEFGH23', 'manager')$$, '%already asked%', 'no duplicate requests');
select throws_like($$select public.create_kami_id_invite((select id from public.businesses), 'ZZZZZZZZ22', 'staff')$$, '%already in this business%', 'cannot ask an existing member');
select throws_like($$select public.create_kami_id_invite((select id from public.businesses), 'QQQQQQQQ22', 'staff')$$, '%No one has that%', 'unknown KAMI ID is refused');
select lives_ok($$select public.renew_invite_link((select id from public.business_invitations where kind = 'link'))$$, 'a link can be renewed');
select lives_ok($$select public.revoke_invitation((select id from public.business_invitations where kind = 'link'))$$, 'an invitation can be revoked');
reset role;

select pg_temp.login('00000000-0000-0000-0000-000000000002');
set local role authenticated;
select throws_ok($$select public.create_invite_link((select id from public.businesses), 'A', 'B', '', 'staff')$$, '42501', null, 'staff cannot invite');
reset role;
select pg_temp.login('00000000-0000-0000-0000-000000000003');
set local role authenticated;
select throws_ok($$select public.revoke_invitation((select id from public.business_invitations limit 1))$$, 'P0002', null, 'a stranger cannot even see invitations');
reset role;

select * from finish();
rollback;
