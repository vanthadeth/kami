-- Console: making a language live or draft needs lang.manage and a reason, and is logged.
begin;
select plan(8);

insert into auth.users (id) values
  ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002');
select set_config('kami.audit_reason', 'Test setup', true);
insert into public.platform_staff (user_id, role_id, status)
select u, (select id from public.platform_roles where key = r), 'active'
from (values
  ('00000000-0000-0000-0000-000000000001'::uuid, 'operations'),
  ('00000000-0000-0000-0000-000000000002'::uuid, 'support')
) as t(u, r);
insert into public.languages (code, name, native_name) values ('th', 'Thai', 'ไทย');
select set_config('kami.audit_reason', '', true);

create function pg_temp.login(p_user text, p_aal text default 'aal2') returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_user, 'aal', p_aal, 'role', 'authenticated')::text, true);
$$;
grant execute on function pg_temp.login(text, text) to authenticated;

select is((select count(*)::int from public.platform_audit_log where action = 'languages.insert' and target_id = 'th'), 1,
  'adding a language is logged with its code');

select pg_temp.login('00000000-0000-0000-0000-000000000002');
set local role authenticated;
select throws_ok($$select public.platform_set_language_status('th', true, 'Reviewed by the team')$$, 'P0002', null,
  'staff without lang.manage cannot make a language live');
reset role;

select pg_temp.login('00000000-0000-0000-0000-000000000001');
set local role authenticated;
select throws_ok($$select public.platform_set_language_status('th', true, ' ')$$, '23514', null, 'a reason is required');
select lives_ok($$select public.platform_set_language_status('th', true, 'Reviewed by the team')$$, 'a manager makes it live');
select is((select status::text from public.languages where code = 'th'), 'live', 'the language is live');
select throws_ok($$select public.platform_set_language_status('th', true, 'Again')$$, 'P0002', null, 'it cannot be made live twice');
select throws_ok($$select public.platform_set_language_status('en', false, 'Hide English')$$, 'P0002', null, 'English cannot be changed');
reset role;

select is((select reason from public.platform_audit_log where action = 'languages.update' and target_id = 'th'), 'Reviewed by the team',
  'the change and its reason are in the platform log');

select * from finish();
rollback;
