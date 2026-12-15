-- Translations: everyone reads live languages and their text; only translation managers
-- (lang.manage, with two-factor) see drafts and change anything.
begin;
select plan(16);

-- 1 operations (has lang.manage), 2 support (no lang.manage), 3 plain user
insert into auth.users (id) values
  ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002'),
  ('00000000-0000-0000-0000-000000000003');
select set_config('kami.audit_reason', 'Test setup', true);
insert into public.platform_staff (user_id, role_id, status)
select u, (select id from public.platform_roles where key = r), 'active'
from (values
  ('00000000-0000-0000-0000-000000000001'::uuid, 'operations'),
  ('00000000-0000-0000-0000-000000000002'::uuid, 'support')
) as t(u, r);
select set_config('kami.audit_reason', '', true);

insert into public.phrases (key, group_key, english) values
  ('signin.zzTitle', 'signin', 'Sign in or create an account'),
  ('common.zzSave',  'common', 'Save');
insert into public.translations (phrase_key, lang_code, text) values ('signin.zzTitle', 'km', 'ចូល ឬ បង្កើតគណនី');
select set_config('kami.audit_reason', 'Test setup', true);
insert into public.languages (code, name, native_name) values ('th', 'Thai', 'ไทย');
select set_config('kami.audit_reason', '', true);
insert into public.translations (phrase_key, lang_code, text, source) values ('common.zzSave', 'th', 'Save', 'english_copy');

create function pg_temp.login(p_user text, p_aal text default 'aal2') returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_user, 'aal', p_aal, 'role', 'authenticated')::text, true);
$$;
grant execute on function pg_temp.login(text, text) to authenticated;

-- Seeds and rules -----------------------------------------------------------------
select is((select count(*)::int from public.languages where status = 'live'), 2, 'English and Khmer start live');
select is((select status::text from public.languages where code = 'th'), 'draft', 'a new language starts as a draft');
select throws_like($$insert into public.translations (phrase_key, lang_code, text) values ('common.zzSave', 'en', 'Save')$$,
  '%master text%', 'English cannot have translation rows');
select throws_ok($$insert into public.phrases (key, group_key, english) values ('home.title', 'signin', 'Hi')$$,
  '23514', null, 'a phrase key must start with its group');
select throws_ok($$update public.languages set status = 'draft' where code = 'en'$$,
  '23514', null, 'English always stays live');

-- Visitors (not signed in) ---------------------------------------------------------
set local role anon;
select is((select count(*)::int from public.languages), 2, 'visitors see live languages only');
select is((select count(*)::int from public.translations where lang_code = 'th'), 0, 'visitors see live translations only');
select is((select count(*)::int from public.phrases where key like '%.zz%'), 2, 'visitors read the English phrases');
select throws_ok($$insert into public.phrases (key, group_key, english) values ('common.x', 'common', 'X')$$,
  '42501', null, 'visitors cannot add phrases');
reset role;

-- A plain signed-in user ----------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-000000000003', 'aal1');
set local role authenticated;
select is((select count(*)::int from public.languages), 2, 'users do not see draft languages');
update public.translations set text = 'hacked' where phrase_key = 'signin.zzTitle';
select is((select text from public.translations where phrase_key = 'signin.zzTitle'), 'ចូល ឬ បង្កើតគណនី', 'users cannot change translations');
reset role;

-- Staff without lang.manage --------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-000000000002');
set local role authenticated;
select throws_ok($$insert into public.languages (code, name, native_name) values ('vi', 'Vietnamese', 'Tiếng Việt')$$,
  '42501', null, 'staff without lang.manage cannot add a language');
reset role;

-- Translation manager ---------------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-000000000001');
set local role authenticated;
select is((select count(*)::int from public.languages), 3, 'managers also see draft languages');
select lives_ok($$update public.translations set text = 'บันทึก', source = 'admin' where phrase_key = 'common.zzSave' and lang_code = 'th'$$,
  'managers edit translations');
delete from public.languages where code = 'en';
select is((select count(*)::int from public.languages where code = 'en'), 1, 'English cannot be removed');
reset role;

-- Without two-factor the manager is just a user.
select pg_temp.login('00000000-0000-0000-0000-000000000001', 'aal1');
set local role authenticated;
select is((select count(*)::int from public.languages), 2, 'no two-factor, no draft languages');
reset role;

select * from finish();
rollback;
