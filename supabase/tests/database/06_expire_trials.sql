-- The daily job expires trials once the trial plus grace days have passed.
begin;
select plan(7);

insert into auth.users (id) values ('00000000-0000-0000-0000-000000000004');
insert into public.businesses (id, name, owner_user_id) values
  ('b0000000-0000-0000-0000-000000000001', 'Past grace', '00000000-0000-0000-0000-000000000004'),
  ('b0000000-0000-0000-0000-000000000002', 'In grace', '00000000-0000-0000-0000-000000000004'),
  ('b0000000-0000-0000-0000-000000000003', 'Suspended', '00000000-0000-0000-0000-000000000004');
select set_config('kami.audit_reason', 'Test setup', true);
insert into public.subscriptions (business_id, plan_id, status, status_before_suspend, trial_ends_at, grace_days)
select b, (select id from public.plans where key = 'free_90'), s,
       case when s = 'suspended' then 'trialing'::public.subscription_status end,
       now() - make_interval(days => d), 14
from (values ('b0000000-0000-0000-0000-000000000001'::uuid, 'trialing'::public.subscription_status, 20),
             ('b0000000-0000-0000-0000-000000000002'::uuid, 'trialing', 5),
             ('b0000000-0000-0000-0000-000000000003'::uuid, 'suspended', 40)) as t(b, s, d);
select set_config('kami.audit_reason', '', true);

select is(private.expire_trials(), 1, 'one trial is expired');
select is((select status::text from public.subscriptions where business_id = 'b0000000-0000-0000-0000-000000000001'),
  'expired', 'past trial plus grace: expired');
select is((select status::text from public.subscriptions where business_id = 'b0000000-0000-0000-0000-000000000002'),
  'trialing', 'inside grace: untouched');
select is((select status::text from public.subscriptions where business_id = 'b0000000-0000-0000-0000-000000000003'),
  'suspended', 'suspended: untouched');
select is((select count(*)::int from public.platform_audit_log where reason = 'Trial and grace period ended'), 1,
  'the change is in the Platform log with a reason');
select is(private.expire_trials(), 0, 'running again changes nothing');
select is((select count(*)::int from public.platform_audit_log where reason = 'Trial and grace period ended'), 1,
  'no duplicate log rows');

select * from finish();
rollback;
