-- Console: the Phrases editor reads and saves one phrase at a time.
begin;
select plan(13);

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
insert into public.phrases (key, group_key, english) values
  ('common.zzA', 'common', 'Alpha'), ('common.zzB', 'common', 'Beta'), ('common.zzC', 'common', 'Gamma');
insert into public.translations (phrase_key, lang_code, text, source) values
  ('common.zzA', 'th', 'อัลฟา', 'machine'), ('common.zzB', 'th', 'Beta', 'english_copy');
select set_config('kami.audit_reason', '', true);

create function pg_temp.login(p_user text, p_aal text default 'aal2') returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_user, 'aal', p_aal, 'role', 'authenticated')::text, true);
$$;
grant execute on function pg_temp.login(text, text) to authenticated;

select pg_temp.login('00000000-0000-0000-0000-000000000001');
set local role authenticated;

select is((select count(*)::int from public.platform_phrase_rows('th', 'common', 'all', '') where key like 'common.zz%'), 3, 'a page lists its phrases');
select is((select count(*)::int from public.platform_phrase_rows('th', 'common', 'review', '') where key like 'common.zz%'), 1, 'review shows machine text only');
select is((select count(*)::int from public.platform_phrase_rows('th', 'common', 'missing', '') where key like 'common.zz%'), 2, 'missing shows no text and kept English');
select is((select count(*)::int from public.platform_phrase_rows('th', 'home', 'all', 'beta') where key like 'common.zz%'), 1, 'a search looks in every page and in English');
select is((select count(*)::int from public.platform_phrase_rows('th', 'common', 'all', 'อัลฟา')), 1, 'a search also looks in the translation');
select is((select review from public.platform_phrase_group_counts('th') where group_key = 'common'), 1, 'counts show what is left to review');

select lives_ok($$select public.platform_save_phrase('th', 'common.zzA', 'อัลฟ่า')$$, 'a manager saves a phrase');
select is((select source from public.platform_phrase_rows('th', 'common', 'all', 'zzA')), 'admin', 'saved text counts as reviewed');
select lives_ok($$select public.platform_save_phrase('th', 'common.zzC', 'แกมมา')$$, 'a missing phrase can be filled');
select lives_ok($$select public.platform_save_phrase('th', 'common.zzC', '  ')$$, 'empty text removes it');
select is((select text from public.platform_phrase_rows('th', 'common', 'all', 'zzC')), null, 'the English shows again');
reset role;

select pg_temp.login('00000000-0000-0000-0000-000000000002');
set local role authenticated;
select throws_ok($$select public.platform_save_phrase('th', 'common.zzA', 'x')$$, '42501', null, 'staff without lang.manage cannot save');
reset role;

select ok(exists (select 1 from public.platform_audit_log where action = 'languages.update' and target_id = 'th' and reason = 'Edited common.zzA (th)'), 'the edit is in the platform log');

select * from finish();
rollback;
