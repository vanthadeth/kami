-- Me app leave: send, edit, void, approve, balance and overlap rules.
begin;
select plan(11);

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
insert into public.business_members (business_id, user_id, role) select id, '00000000-0000-0000-0000-000000000002', 'staff' from public.businesses;

set local role authenticated;
select lives_ok($$select public.save_leave_settings((select id from public.businesses), 5, 2)$$, 'the owner sets the allowance');
reset role;

select pg_temp.login('00000000-0000-0000-0000-000000000002');
set local role authenticated;
select lives_ok($$select public.request_leave((select id from public.businesses), 'annual', '2027-03-01', '2027-03-03')$$, 'a member sends a request');
select is((select days from public.leave_requests), 3.0, 'three calendar days');
select throws_like($$select public.request_leave((select id from public.businesses), 'annual', '2027-03-03', '2027-03-04')$$, '%already have leave%', 'no overlapping leave');
select throws_like($$select public.request_leave((select id from public.businesses), 'annual', '2027-04-01', '2027-04-03')$$, '%Not enough leave days%', 'cannot go over the allowance');
select lives_ok($$select public.edit_leave((select id from public.leave_requests), 'annual', '2027-03-01', '2027-03-02', 'full')$$, 'a pending request can be edited');
select throws_ok($$select public.decide_leave((select id from public.leave_requests), true)$$, '42501', null, 'staff cannot approve');
reset role;

select pg_temp.login('00000000-0000-0000-0000-000000000001');
set local role authenticated;
select lives_ok($$select public.decide_leave((select id from public.leave_requests), true)$$, 'the owner approves');
reset role;

select pg_temp.login('00000000-0000-0000-0000-000000000002');
set local role authenticated;
select throws_like($$select public.void_leave((select id from public.leave_requests))$$, '%pending%', 'an approved request cannot be voided');
reset role;

select pg_temp.login('00000000-0000-0000-0000-000000000003');
set local role authenticated;
select is((select count(*)::int from public.leave_requests), 0, 'an outsider sees nothing');
select * from finish();
rollback;
