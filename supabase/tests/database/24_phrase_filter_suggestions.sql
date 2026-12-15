-- The Phrases editor can filter to phrases that have an open suggestion.
begin;
select plan(3);

insert into auth.users (id) values ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002');
select set_config('kami.audit_reason', 'Test setup', true);
insert into public.platform_staff (user_id, role_id, status)
values ('00000000-0000-0000-0000-000000000001', (select id from public.platform_roles where key = 'operations'), 'active');
select set_config('kami.audit_reason', '', true);
insert into public.phrases (key, group_key, english) values ('common.zzA', 'common', 'Alpha'), ('common.zzB', 'common', 'Beta');
insert into public.translation_suggestions (phrase_key, lang_code, text, suggested_by)
values ('common.zzA', 'km', 'អាល់ហ្វា', '00000000-0000-0000-0000-000000000002');

create function pg_temp.login(p_user text, p_aal text default 'aal1') returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_user, 'aal', p_aal, 'role', 'authenticated')::text, true);
$$;
grant execute on function pg_temp.login(text, text) to authenticated;

select pg_temp.login('00000000-0000-0000-0000-000000000001', 'aal2');
set local role authenticated;
select is((select count(*)::int from public.platform_phrase_rows('km', '', 'suggestions', '')), 1, 'one phrase has an open suggestion');
select is((select key from public.platform_phrase_rows('km', '', 'suggestions', '')), 'common.zzA', 'it is the right phrase');
select cmp_ok((select count(*)::int from public.platform_phrase_rows('km', 'common', 'all', '')), '>', 1, 'the other filters are unchanged');
reset role;

select * from finish();
rollback;
