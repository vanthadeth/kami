-- Me app attendance: clock in and out, late minutes, who can read what.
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
insert into public.business_members (business_id, user_id, role) select id, '00000000-0000-0000-0000-000000000002', 'staff' from public.businesses;

set local role authenticated;
select lives_ok($$select public.save_work_settings((select id from public.businesses), '00:00', '23:59', 0)$$, 'the owner can set work hours');
select throws_like($$select public.save_work_settings((select id from public.businesses), '17:00', '08:00', 0)$$, '%end after it starts%', 'a shift must end after it starts');
reset role;

select pg_temp.login('00000000-0000-0000-0000-000000000002');
set local role authenticated;
select throws_ok($$select public.save_work_settings((select id from public.businesses), '08:00', '17:00', 0)$$, '42501', null, 'staff can''t change work hours');
select throws_like($$select public.clock_out((select id from public.businesses))$$, '%Clock in first%', 'clock out needs a clock-in');
select lives_ok($$select public.clock_in((select id from public.businesses))$$, 'a member can clock in');
select throws_like($$select public.clock_in((select id from public.businesses))$$, '%already clocked in%', 'only one clock-in a day');
select ok(abs((select late_minutes from public.attendance) - floor(extract(epoch from ((now() at time zone 'Asia/Phnom_Penh')::time)) / 60)::int) <= 1, 'late minutes are counted from the shift start');
select lives_ok($$select public.clock_out((select id from public.businesses))$$, 'and clock out');
select throws_like($$select public.clock_out((select id from public.businesses))$$, '%already clocked out%', 'clock out only once');
select throws_ok($$insert into public.attendance (business_id, user_id, work_date, clock_in) select id, auth.uid(), current_date - 1, now() from public.businesses$$, '42501', null, 'rows can''t be added directly');
reset role;

select pg_temp.login('00000000-0000-0000-0000-000000000003');
set local role authenticated;
select is((select count(*)::int from public.attendance), 0, 'someone outside the business sees nothing');
select throws_like($$select public.clock_in((select id from public.businesses))$$, '%not an active member%', 'and can''t clock in');
reset role;

select * from finish();
