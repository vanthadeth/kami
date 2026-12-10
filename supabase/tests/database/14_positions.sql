-- The position list: add, rename, delete, and picking from it.
begin;
select plan(12);

insert into auth.users (id) values
  ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002'), ('00000000-0000-0000-0000-000000000003');
create function pg_temp.login(p_user text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_user, 'aal', 'aal1', 'role', 'authenticated')::text, true);
$$;
grant execute on function pg_temp.login(text) to authenticated;

select pg_temp.login('00000000-0000-0000-0000-000000000001');
set local role authenticated;
select public.create_business('Test Bakery');
reset role;
insert into public.business_members (business_id, user_id, role, position, department)
  select id, '00000000-0000-0000-0000-000000000002', 'staff', 'Baker', 'Kitchen' from public.businesses;
insert into public.business_positions (business_id, name) select id, 'Baker' from public.businesses;

set local role authenticated;
select lives_ok($$select public.create_position((select id from public.businesses), 'Cashier')$$, 'a position can be added');
select throws_like($$select public.create_position((select id from public.businesses), 'cashier')$$, '%already exists%', 'names are unique, ignoring case');
select throws_like($$select public.create_position((select id from public.businesses), ' ')$$, '%Enter a name%', 'a name is required');
select lives_ok($$select public.rename_position((select id from public.businesses), (select id from public.business_positions where name = 'Baker'), 'Head baker')$$, 'a position can be renamed');
select is((select "position" from public.business_members where user_id = '00000000-0000-0000-0000-000000000002'), 'Head baker', 'and its people follow the new name');
select throws_like($$select public.delete_position((select id from public.businesses), (select id from public.business_positions where name = 'Head baker'))$$, '%Move the people%', 'a position with people can''t be deleted');
select lives_ok($$select public.delete_position((select id from public.businesses), (select id from public.business_positions where name = 'Cashier'))$$, 'an unused position can be deleted');
select throws_like($$select public.update_member((select id from public.businesses), '00000000-0000-0000-0000-000000000002', 'Nobody', 'Kitchen', 'staff')$$, '%position does not exist%', 'a person can only get a listed position');
select throws_like($$select public.create_invite_link((select id from public.businesses), 'Sok', 'Nobody', '', 'staff')$$, '%position does not exist%', 'an invite can only name a listed position');
select lives_ok($$select public.create_invite_link((select id from public.businesses), 'Sok', 'head BAKER', '', 'staff')$$, 'a listed position works (any letter case)');
reset role;

select pg_temp.login('00000000-0000-0000-0000-000000000003');
set local role authenticated;
select throws_ok($$select public.create_position((select id from public.businesses), 'Hack')$$, '42501', null, 'someone outside the business can''t add positions');
select is((select count(*)::int from public.business_positions), 0, 'and can''t read the list');
reset role;

select * from finish();
rollback;
