-- The department list: seeding, add, rename, delete, and picking from it.
begin;
select plan(13);

insert into auth.users (id) values
  ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002'), ('00000000-0000-0000-0000-000000000003');
create function pg_temp.login(p_user text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_user, 'aal', 'aal1', 'role', 'authenticated')::text, true);
$$;
grant execute on function pg_temp.login(text) to authenticated;

select pg_temp.login('00000000-0000-0000-0000-000000000001');
set local role authenticated;
select public.create_business('Test Bakery');
select public.create_position((select id from public.businesses), 'Baker');
reset role;
insert into public.business_members (business_id, user_id, role, position, department)
  select id, '00000000-0000-0000-0000-000000000002', 'staff', 'Baker', 'Kitchen' from public.businesses;

set local role authenticated;
select is((select count(*)::int from public.business_departments), 4, 'a new business starts with four departments');
select lives_ok($$select public.create_department((select id from public.businesses), 'Delivery')$$, 'a department can be added');
select throws_like($$select public.create_department((select id from public.businesses), 'delivery')$$, '%already exists%', 'names are unique, ignoring case');
select throws_like($$select public.create_department((select id from public.businesses), '  ')$$, '%Enter a name%', 'a name is required');
select lives_ok($$select public.rename_department((select id from public.businesses), (select id from public.business_departments where name = 'Kitchen'), 'Bakery floor')$$, 'a department can be renamed');
select is((select department from public.business_members where user_id = '00000000-0000-0000-0000-000000000002'), 'Bakery floor', 'and its people follow the new name');
select throws_like($$select public.delete_department((select id from public.businesses), (select id from public.business_departments where name = 'Bakery floor'))$$, '%Move the people%', 'a department with people can''t be deleted');
select lives_ok($$select public.delete_department((select id from public.businesses), (select id from public.business_departments where name = 'Delivery'))$$, 'an unused department can be deleted');
select throws_like($$select public.update_member((select id from public.businesses), '00000000-0000-0000-0000-000000000002', 'Baker', 'Nowhere', 'staff')$$, '%department does not exist%', 'a person can only get a listed department');
select throws_like($$select public.create_invite_link((select id from public.businesses), 'Sok', 'Baker', 'Nowhere', 'staff')$$, '%department does not exist%', 'an invite can only name a listed department');
select lives_ok($$select public.create_invite_link((select id from public.businesses), 'Sok', 'Baker', 'back office', 'staff')$$, 'a listed department works (any letter case)');
reset role;

select pg_temp.login('00000000-0000-0000-0000-000000000003');
set local role authenticated;
select throws_ok($$select public.create_department((select id from public.businesses), 'Hack')$$, '42501', null, 'someone outside the business can''t add departments');
select is((select count(*)::int from public.business_departments), 0, 'and can''t read the list');
reset role;

select * from finish();
rollback;
