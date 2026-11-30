-- create_business, owner access and staff visibility.
begin;
select plan(11);

insert into auth.users (id) values
  ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002'),
  ('00000000-0000-0000-0000-000000000003');
select set_config('kami.audit_reason', 'Test setup', true);
insert into public.platform_staff (user_id, role_id, status)
select '00000000-0000-0000-0000-000000000003', id, 'active' from public.platform_roles where key = 'support';
select set_config('kami.audit_reason', '', true);

create function pg_temp.login(p_user text, p_aal text default 'aal1') returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_user, 'aal', p_aal, 'role', 'authenticated')::text, true);
$$;
grant execute on function pg_temp.login(text, text) to authenticated;

-- Anonymous visitors cannot create businesses
set local role anon;
select throws_ok($$select public.create_business('Nope')$$, '42501', null, 'anon cannot create a business');
reset role;

-- Owner creates a business
select pg_temp.login('00000000-0000-0000-0000-000000000001');
set local role authenticated;
select lives_ok($$select public.create_business('Sok Bakery')$$, 'a signed-in user can create a business');
select throws_like($$select public.create_business('   ')$$, '%needs a name%', 'a blank name is refused');
select is((select count(*)::int from public.businesses), 1, 'the owner sees their business');
select is((select status::text from public.subscriptions), 'trialing', 'the owner sees a trialing subscription');
select throws_ok($$insert into public.businesses (name, owner_user_id) values ('Direct', '00000000-0000-0000-0000-000000000001')$$,
  '42501', null, 'a business cannot be inserted directly');
reset role;

-- Trial runs 90 days on free_90
select is((select (trial_ends_at::date - created_at::date) from public.subscriptions), 90, 'the trial lasts 90 days');
select ok(exists (select 1 from public.platform_audit_log where action = 'subscriptions.insert' and business_id is not null),
  'the subscription start is logged against the business');

-- Another user sees nothing
select pg_temp.login('00000000-0000-0000-0000-000000000002');
set local role authenticated;
select is((select count(*)::int from public.businesses), 0, 'another user sees no businesses');
reset role;

-- Staff: only with two-factor
select pg_temp.login('00000000-0000-0000-0000-000000000003', 'aal1');
set local role authenticated;
select is((select count(*)::int from public.businesses), 0, 'staff without two-factor see no businesses');
reset role;
select pg_temp.login('00000000-0000-0000-0000-000000000003', 'aal2');
set local role authenticated;
select is((select count(*)::int from public.businesses), 1, 'staff with two-factor and biz.view see businesses');
reset role;

select * from finish();
rollback;
