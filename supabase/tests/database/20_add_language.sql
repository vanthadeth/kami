-- Console: adding a language and saving its translations.
begin;
select plan(11);

insert into auth.users (id) values
  ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002');
select set_config('kami.audit_reason', 'Test setup', true);
insert into public.platform_staff (user_id, role_id, status)
select u, (select id from public.platform_roles where key = r), 'active'
from (values
  ('00000000-0000-0000-0000-000000000001'::uuid, 'operations'),
  ('00000000-0000-0000-0000-000000000002'::uuid, 'support')
) as t(u, r);
select set_config('kami.audit_reason', '', true);

create function pg_temp.login(p_user text, p_aal text default 'aal2') returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_user, 'aal', p_aal, 'role', 'authenticated')::text, true);
$$;
grant execute on function pg_temp.login(text, text) to authenticated;

-- Staff without lang.manage
select pg_temp.login('00000000-0000-0000-0000-000000000002');
set local role authenticated;
select throws_ok($$select public.platform_add_language('vi', 'Vietnamese', 'Tiếng Việt', 'New market')$$, '42501', null, 'staff without lang.manage cannot add a language');
reset role;

-- Translation manager
select pg_temp.login('00000000-0000-0000-0000-000000000001');
set local role authenticated;
select throws_ok($$select public.platform_add_language('vi', 'Vietnamese', 'Tiếng Việt', ' ')$$, '23514', null, 'a reason is required');
select lives_ok($$select public.platform_add_language('vi', 'Vietnamese', 'Tiếng Việt', 'New market')$$, 'a manager adds a language');
select is((select status::text from public.languages where code = 'vi'), 'draft', 'it starts as a draft');
select throws_ok($$select public.platform_add_language('vi', 'Vietnamese', 'Tiếng Việt', 'Again')$$, '23505', null, 'it cannot be added twice');

select is(public.platform_untranslated_count('vi'), (select count(*)::int from public.phrases), 'every phrase still needs a translation');
select is((select count(*)::int from public.platform_untranslated_phrases('vi', 5)), 5, 'the next batch has the asked size');

select is(public.platform_save_translations('vi',
  (select jsonb_agg(jsonb_build_object('key', key, 'text', english || ' (vi)', 'source', 'machine')) from public.platform_untranslated_phrases('vi', 3)),
  'Machine translation'), 3, 'a batch is saved');
select is(public.platform_untranslated_count('vi'), (select count(*)::int from public.phrases) - 3, 'saved phrases are no longer waiting');
select is(public.platform_save_translations('vi',
  (select jsonb_agg(jsonb_build_object('key', key, 'text', 'x', 'source', 'machine')) from (select key from public.phrases order by key limit 3) q),
  'Machine translation'), 0, 'existing translations are never overwritten');
reset role;

select ok(exists (select 1 from public.platform_audit_log where action = 'languages.update' and target_id = 'vi' and reason = 'Machine translation'),
  'the batch is in the platform log');

select * from finish();
rollback;
