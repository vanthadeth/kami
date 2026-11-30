-- Suspend and reactivate through platform_set_business_suspended.
begin;
select plan(8);

insert into auth.users (id) values
  ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002'),
  ('00000000-0000-0000-0000-000000000004');
select set_config('kami.audit_reason', 'Test setup', true);
insert into public.platform_staff (user_id, role_id, status)
select u, (select id from public.platform_roles where key = r), 'active'
from (values ('00000000-0000-0000-0000-000000000001'::uuid, 'superadmin'),
             ('00000000-0000-0000-0000-000000000002'::uuid, 'auditor')) as t(u, r);
insert into public.businesses (id, name, owner_user_id) values
  ('b0000000-0000-0000-0000-000000000001', 'Test business', '00000000-0000-0000-0000-000000000004');
insert into public.subscriptions (business_id, plan_id)
select 'b0000000-0000-0000-0000-000000000001', id from public.plans where key = 'free_90';
select set_config('kami.audit_reason', '', true);

create function pg_temp.login(p_user text, p_aal text default 'aal2') returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_user, 'aal', p_aal, 'role', 'authenticated')::text, true);
$$;
grant execute on function pg_temp.login(text, text) to authenticated;

-- An auditor (no biz.suspend) cannot
select pg_temp.login('00000000-0000-0000-0000-000000000002');
set local role authenticated;
select throws_ok($$select public.platform_set_business_suspended('b0000000-0000-0000-0000-000000000001', true, 'Trying')$$,
  'P0002', null, 'a role without biz.suspend cannot suspend');
reset role;

-- Only a superadmin holds biz.suspend; a reason is required
select pg_temp.login('00000000-0000-0000-0000-000000000001');
set local role authenticated;
select throws_like($$select public.platform_set_business_suspended('b0000000-0000-0000-0000-000000000001', true, ' ')$$,
  '%reason is required%', 'a reason is required');
select lives_ok($$select public.platform_set_business_suspended('b0000000-0000-0000-0000-000000000001', true, 'Unpaid invoice')$$,
  'biz.suspend can suspend');
reset role;
select is((select status::text from public.subscriptions), 'suspended', 'the business is suspended');
select is((select status_before_suspend::text from public.subscriptions), 'trialing', 'the earlier status is remembered');

select pg_temp.login('00000000-0000-0000-0000-000000000001');
set local role authenticated;
select lives_ok($$select public.platform_set_business_suspended('b0000000-0000-0000-0000-000000000001', false, 'Paid')$$,
  'biz.suspend can reactivate');
reset role;
select is((select status::text from public.subscriptions), 'trialing', 'reactivating restores the earlier status');
select is((select count(*)::int from public.platform_audit_log where reason in ('Unpaid invoice', 'Paid')), 2,
  'both changes are logged with their reasons');

select * from finish();
rollback;
