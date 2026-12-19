-- Me app records: job description, KPI months, payslips and rewards; who can write and who can read.
begin;
select plan(10);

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
select lives_ok($$select public.save_job_description((select id from public.businesses), '00000000-0000-0000-0000-000000000002', 'Sell well', array['Open the shop','Count the till'], 'The owner', 'Full time')$$, 'the owner writes a job description');
select lives_ok($$select public.save_kpi_month((select id from public.businesses), '00000000-0000-0000-0000-000000000002', '2026-12-01', 86, null, '[{"name":"Sales","actual":8400,"target":9000,"unit":"money","note":"on track"},{"name":"Visits","actual":12,"target":10}]'::jsonb)$$, 'the owner saves a KPI month');
select lives_ok($$select public.save_payslip((select id from public.businesses), '00000000-0000-0000-0000-000000000002', '2026-11-01', 640, 90, 40, 130, 0, 17.6, 0, '2026-11-28', true)$$, 'the owner publishes a payslip');
select lives_ok($$select public.save_payslip((select id from public.businesses), '00000000-0000-0000-0000-000000000002', '2026-12-01', 640, 0, 40, 0, 0, 0, 0, null, false)$$, 'the owner keeps a draft payslip');
select lives_ok($$select public.give_reward((select id from public.businesses), '00000000-0000-0000-0000-000000000002', 'award', 'Star of the month', 'November', 'Well done.', 'The owner', '2026-12-05')$$, 'the owner gives a reward');
reset role;

select pg_temp.login('00000000-0000-0000-0000-000000000002');
set local role authenticated;
select throws_ok($$select public.give_reward((select id from public.businesses), '00000000-0000-0000-0000-000000000002', 'award', 'Self award', '', '', '', null)$$, '42501', null, 'staff cannot give rewards');
select is((select count(*)::int from public.payslips), 1, 'staff see only the published payslip');
select is((select count(*)::int from public.kpi_items), 2, 'staff read their own KPI items');
select lives_ok($$select public.read_reward((select id from public.rewards))$$, 'staff mark a reward as read');
reset role;

select pg_temp.login('00000000-0000-0000-0000-000000000003');
set local role authenticated;
select is((select count(*)::int from public.rewards) + (select count(*)::int from public.payslips), 0, 'an outsider sees nothing');
select * from finish();
rollback;
