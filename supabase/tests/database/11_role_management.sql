-- Creating, renaming, deleting roles and setting their permissions.
begin;
select plan(14);

insert into auth.users (id) values
  ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002');
create function pg_temp.login(p_user text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_user, 'aal', 'aal1', 'role', 'authenticated')::text, true);
$$;
grant execute on function pg_temp.login(text) to authenticated;

select pg_temp.login('00000000-0000-0000-0000-000000000001');
set local role authenticated;
select public.create_business('Test Bakery');
select is(public.create_role((select id from public.businesses), 'Cashier', 'Takes payments', 'staff'), 'cashier', 'a role gets a key from its name');
select is((select count(*)::int from public.role_permissions rp join public.business_roles r on r.id = rp.role_id where r.key = 'cashier'), 8, 'it starts with a full set of permissions');
select is((select can_view::text from public.role_permissions rp join public.business_roles r on r.id = rp.role_id where r.key = 'cashier' and app_key = 'sales'), 'own', 'copied from the chosen role');
select throws_like($$select public.create_role((select id from public.businesses), 'cashier', '', 'staff')$$, '%already exists%', 'role names are unique');
select matches(public.create_role((select id from public.businesses), 'អ្នកលក់', '', 'staff'), '^role', 'a Khmer name still gets a key');
select lives_ok($$select public.set_role_permission((select id from public.businesses), 'cashier', 'inventory', 'team', 'own', 'none', 'none')$$, 'permissions can be set');
select throws_like($$select public.set_role_permission((select id from public.businesses), 'cashier', 'inventory', 'own', 'team', 'none', 'none')$$, '%further than View%', 'Create can''t be wider than View');
select throws_like($$select public.set_role_permission((select id from public.businesses), 'owner', 'sales', 'none', 'none', 'none', 'none')$$, '%owner role is fixed%', 'owner is fixed');
select throws_like($$select public.set_role_permission((select id from public.businesses), 'cashier', 'users', 'all', 'all', 'all', 'all')$$, '%owner only%', 'Users & roles stays owner-only');
select lives_ok($$select public.update_role((select id from public.businesses), 'cashier', 'Till operator', 'Counter')$$, 'a custom role can be renamed');
select throws_like($$select public.update_role((select id from public.businesses), 'staff', 'Crew', '')$$, '%can''t be renamed%', 'built-in roles can''t be renamed');
select throws_like($$select public.delete_role((select id from public.businesses), 'manager')$$, '%can''t be deleted%', 'built-in roles can''t be deleted');
select lives_ok($$select public.delete_role((select id from public.businesses), 'cashier')$$, 'an unused custom role can be deleted');
reset role;

select pg_temp.login('00000000-0000-0000-0000-000000000002');
set local role authenticated;
select throws_ok($$select public.create_role((select id from public.businesses), 'Hacker', '', 'staff')$$, '42501', null, 'someone outside the business can''t create roles');
reset role;

select * from finish();
rollback;
