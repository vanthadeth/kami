-- Roles, per-app scopes, overrides and who can read what.
begin;
select plan(13);

insert into auth.users (id) values
  ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002'),
  ('00000000-0000-0000-0000-000000000003'), ('00000000-0000-0000-0000-000000000004');
create function pg_temp.login(p_user text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_user, 'aal', 'aal1', 'role', 'authenticated')::text, true);
$$;
grant execute on function pg_temp.login(text) to authenticated;

select pg_temp.login('00000000-0000-0000-0000-000000000001');
set local role authenticated;
select lives_ok($$select public.create_business('Test Bakery')$$, 'owner creates a business');
reset role;

-- The staff and a suspended member join (direct insert as the test setup)
insert into public.business_members (business_id, user_id, role, position, department, status)
select id, '00000000-0000-0000-0000-000000000002', 'staff', 'Barista', 'Front of house', 'active' from public.businesses;
insert into public.business_members (business_id, user_id, role, status)
select id, '00000000-0000-0000-0000-000000000003', 'manager', 'suspended' from public.businesses;

select is((select count(*)::int from public.business_roles), 3, 'new business starts with owner, manager and staff');
select is((select count(*)::int from public.role_permissions), 24, 'each role has a row for each of the 8 apps');
select is((select count(*)::int from public.user_profiles), 4, 'every user has a KAMI ID');
select throws_ok($$update public.role_permissions set can_create = 'all' where can_view = 'none' and can_create = 'none'$$,
  '23514', null, 'Create cannot be wider than View');
select throws_ok($$update public.role_permissions set can_view = 'team' where app_key = 'users'$$,
  '23514', null, 'admin apps are None or All only');
select throws_ok($$insert into public.business_invitations (business_id, kind, kami_id, role_key)
  select id, 'kami_id', 'ABCDEFGH23', 'owner' from public.businesses$$, '23514', null, 'nobody is invited as owner');

-- Owner sees everything; staff sees roles but not the other members
select pg_temp.login('00000000-0000-0000-0000-000000000001');
set local role authenticated;
select is((select count(*)::int from public.business_members), 3, 'owner reads every member');
reset role;
select pg_temp.login('00000000-0000-0000-0000-000000000002');
set local role authenticated;
select is((select count(*)::int from public.business_members), 1, 'staff reads only their own membership');
select is((select count(*)::int from public.business_roles), 3, 'staff can read the roles');
select is((select can_view::text from public.my_access((select id from public.businesses)) where app_key = 'sales'), 'own',
  'staff sales scope comes from the role');
reset role;

-- An override replaces the role row for that app
insert into public.member_permissions (business_id, user_id, app_key, can_view)
select id, '00000000-0000-0000-0000-000000000002', 'sales', 'all' from public.businesses;
select pg_temp.login('00000000-0000-0000-0000-000000000002');
set local role authenticated;
select is((select can_view::text from public.my_access((select id from public.businesses)) where app_key = 'sales'), 'all',
  'an override replaces the role for that app');
reset role;

-- Suspended members get no access
select pg_temp.login('00000000-0000-0000-0000-000000000003');
set local role authenticated;
select is((select count(*)::int from public.my_access((select id from public.businesses))), 0, 'a suspended member has no access');
reset role;

select * from finish();
rollback;
