-- Only the owner can list the team, and gets names, status and override counts.
begin;
select plan(6);

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-000000000001', 'dara@example.com', '{"full_name":"Dara Sok"}'),
  ('00000000-0000-0000-0000-000000000002', 'vichea@example.com', null),
  ('00000000-0000-0000-0000-000000000003', 'other@example.com', null);
create function pg_temp.login(p_user text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_user, 'aal', 'aal1', 'role', 'authenticated')::text, true);
$$;
grant execute on function pg_temp.login(text) to authenticated;

select pg_temp.login('00000000-0000-0000-0000-000000000001');
set local role authenticated;
select public.create_business('Test Bakery');
reset role;
insert into public.business_members (business_id, user_id, role, position, department)
select id, '00000000-0000-0000-0000-000000000002', 'staff', 'Barista', 'Front of house' from public.businesses;
insert into public.member_permissions (business_id, user_id, app_key, can_view)
select id, '00000000-0000-0000-0000-000000000002', 'sales', 'all' from public.businesses;

select pg_temp.login('00000000-0000-0000-0000-000000000001');
set local role authenticated;
select is((select count(*)::int from public.list_business_members((select id from public.businesses))), 2, 'owner sees both members');
select is((select display_name from public.list_business_members((select id from public.businesses)) limit 1), 'Dara Sok', 'owner comes first, with the full name');
select is((select override_count from public.list_business_members((select id from public.businesses)) where role = 'staff'), 1, 'override count is shown');
select is((select display_name from public.list_business_members((select id from public.businesses)) where role = 'staff'), 'vichea', 'falls back to the email name');
reset role;

select pg_temp.login('00000000-0000-0000-0000-000000000002');
set local role authenticated;
select throws_ok($$select * from public.list_business_members((select id from public.businesses))$$, '42501', null, 'staff cannot list the team');
reset role;
select pg_temp.login('00000000-0000-0000-0000-000000000003');
set local role authenticated;
select throws_ok($$select * from public.list_business_members('b0000000-0000-0000-0000-000000000099')$$, '42501', null, 'a stranger cannot list any team');
reset role;

select * from finish();
rollback;
