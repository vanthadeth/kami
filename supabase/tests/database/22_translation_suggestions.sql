-- Suggestions and votes: who may suggest and vote, what people can see, and how staff decide.
begin;
select plan(18);

-- 1 translation manager (operations), 2 and 3 ordinary users
insert into auth.users (id) values
  ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002'), ('00000000-0000-0000-0000-000000000003');
select set_config('kami.audit_reason', 'Test setup', true);
insert into public.platform_staff (user_id, role_id, status)
values ('00000000-0000-0000-0000-000000000001', (select id from public.platform_roles where key = 'operations'), 'active');
insert into public.languages (code, name, native_name) values ('th', 'Thai', 'ไทย');
select set_config('kami.audit_reason', '', true);
insert into public.user_profiles (user_id, kami_id, display_name) values
  ('00000000-0000-0000-0000-000000000002', 'AAAAAAAAAA', 'Sophea C.')
  on conflict (user_id) do update set display_name = 'Sophea C.';
insert into public.phrases (key, group_key, english) values ('common.zzOwner', 'common', 'Owner');
insert into public.translations (phrase_key, lang_code, text, source) values ('common.zzOwner', 'km', 'ម្ចាស់', 'admin');

create function pg_temp.login(p_user text, p_aal text default 'aal1') returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_user, 'aal', p_aal, 'role', 'authenticated')::text, true);
$$;
grant execute on function pg_temp.login(text, text) to authenticated;

-- Visitors
set local role anon;
select throws_ok($$select * from public.translation_suggestions$$, '42501', null, 'visitors cannot read suggestions');
reset role;

-- User 2 suggests
select pg_temp.login('00000000-0000-0000-0000-000000000002');
set local role authenticated;
select lives_ok($$select public.suggest_translation('common.zzOwner', 'km', 'ម្ចាស់អាជីវកម្ម')$$, 'a user suggests text in a live language');
select throws_ok($$select public.suggest_translation('common.zzOwner', 'th', 'เจ้าของ')$$, '42501', null, 'not in a draft language');
select throws_ok($$select public.suggest_translation('common.zzOwner', 'km', 'ម្ចាស់ក្រុមហ៊ុន')$$, '23505', null, 'only one open suggestion per phrase');
select throws_ok($$select public.vote_translation((select id from public.translation_suggestions limit 1), 1)$$, '42501', null, 'nobody votes on their own suggestion');
select is((select count(*)::int from public.list_translation_suggestions('km')), 0, 'my own suggestion is not in the list to vote on');
select is((select count(*)::int from public.my_translation_suggestions('km')), 1, 'it shows under my suggestions');
reset role;

-- User 3 votes
select pg_temp.login('00000000-0000-0000-0000-000000000003');
set local role authenticated;
select is((select count(*)::int from public.translation_suggestions), 0, 'others cannot read the suggestion table directly');
select is((select count(*)::int from public.list_translation_suggestions('km')), 1, 'but see it in the list to vote on');
select lives_ok($$select public.vote_translation((select id from public.list_translation_suggestions('km') limit 1), 1)$$, 'a user votes better');
select lives_ok($$select public.vote_translation((select id from public.list_translation_suggestions('km') limit 1), -1)$$, 'and may change the vote');
select is((select down from public.list_translation_suggestions('km')), 1, 'one vote each, the last counts');
select throws_ok($$select public.platform_decide_suggestion((select id from public.list_translation_suggestions('km') limit 1), true)$$, 'P0002', null, 'a user cannot publish');
reset role;

-- Manager
select pg_temp.login('00000000-0000-0000-0000-000000000001', 'aal2');
set local role authenticated;
select is((select author from public.platform_list_suggestions('km')), 'Sophea C.', 'managers see who suggested');
select lives_ok($$select public.platform_decide_suggestion((select id from public.platform_list_suggestions('km') limit 1), true)$$, 'a manager publishes');
select is((select source::text || ':' || text from public.translations where phrase_key = 'common.zzOwner' and lang_code = 'km'), 'community:ម្ចាស់អាជីវកម្ម', 'the text became the translation');
reset role;

select pg_temp.login('00000000-0000-0000-0000-000000000003');
set local role authenticated;
select throws_ok($$select public.vote_translation((select id from public.translation_suggestions where status = 'published'), 1)$$, '42501', null, 'no voting after a decision');
reset role;

select ok(exists (select 1 from public.platform_audit_log where reason = 'Published suggestion for common.zzOwner (km)'), 'the decision is in the platform log');

select * from finish();
rollback;
