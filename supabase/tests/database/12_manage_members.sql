-- Managing one person: details, status, access overrides.
begin;
select plan(16);

insert into auth.users (id) values
  ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002'), ('00000000-0000-0000-0000-000000000003');
create function pg_temp.login(p_user text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_user, 'aal', 'aal1', 'role', 'authenticated')::text, true);
$$;
grant execute on function pg_temp.login(text) to authenticated;

select pg_temp.login('00000000-0000-0000-0000-000000000001');
set local role authenticated;
select public.create_business('Test Bakery');
select public.create_position((select id from public.businesses), 'Head baker');
reset role;
insert into public.business_members (business_id, user_id, role, position, department)
  select id, '00000000-0000-0000-0000-000000000002', 'staff', 'Baker', 'Kitchen' from public.businesses;

set local role authenticated;
select lives_ok($$select public.update_member((select id from public.businesses), '00000000-0000-0000-0000-000000000002', 'Head baker', 'Kitchen', 'manager')$$, 'details can be changed');
select is((select role || '/' || position from public.business_members where user_id = '00000000-0000-0000-0000-000000000002'), 'manager/Head baker', 'and they stick');
select throws_like($$select public.update_member((select id from public.businesses), '00000000-0000-0000-0000-000000000002', 'x', '', 'owner')$$, '%one owner%', 'nobody else becomes owner');
select throws_like($$select public.update_member((select id from public.businesses), '00000000-0000-0000-0000-000000000002', 'x', '', 'nope')$$, '%does not exist%', 'the role must exist');
select throws_like($$select public.update_member((select id from public.businesses), '00000000-0000-0000-0000-000000000001', 'x', '', 'staff')$$, '%owner can''t be changed%', 'the owner can''t be edited');
select lives_ok($$select public.set_member_status((select id from public.businesses), '00000000-0000-0000-0000-000000000002', 'suspended', 'On leave')$$, 'a person can be suspended');
select is((select status::text || '/' || status_reason from public.business_members where user_id = '00000000-0000-0000-0000-000000000002'), 'suspended/On leave', 'with a reason');
select throws_like($$select public.set_member_status((select id from public.businesses), '00000000-0000-0000-0000-000000000002', 'suspended', '')$$, '%already%', 'same status twice is refused');
select throws_like($$select public.set_member_status((select id from public.businesses), '00000000-0000-0000-0000-000000000001', 'suspended', '')$$, '%owner can''t be changed%', 'you can''t suspend yourself');
select lives_ok($$select public.set_member_permission((select id from public.businesses), '00000000-0000-0000-0000-000000000002', 'employees', 'team', 'none', 'none', 'none')$$, 'an override can be set');
select throws_like($$select public.set_member_permission((select id from public.businesses), '00000000-0000-0000-0000-000000000002', 'sales', 'own', 'team', 'none', 'none')$$, '%further than View%', 'Create can''t be wider than View');
select throws_like($$select public.set_member_permission((select id from public.businesses), '00000000-0000-0000-0000-000000000002', 'users', 'all', 'all', 'all', 'all')$$, '%owner only%', 'Users & roles stays owner-only');
select throws_like($$select public.set_member_permission((select id from public.businesses), '00000000-0000-0000-0000-000000000002', 'settings', 'own', 'none', 'none', 'none')$$, '%None or All%', 'admin apps are None or All');
select lives_ok($$select public.clear_member_permission((select id from public.businesses), '00000000-0000-0000-0000-000000000002', null)$$, 'overrides can be reset');
reset role;

select pg_temp.login('00000000-0000-0000-0000-000000000003');
set local role authenticated;
select throws_ok($$select public.set_member_status((select id from public.businesses), '00000000-0000-0000-0000-000000000002', 'active', '')$$, '42501', null, 'someone outside the business can''t manage people');
reset role;

select pg_temp.login('00000000-0000-0000-0000-000000000002');
set local role authenticated;
select is((select count(*)::int from public.businesses), 0, 'a suspended person no longer sees the business');
reset role;

select * from finish();
rollback;
