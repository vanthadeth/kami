-- Error messages and app tile names are in the database, with Khmer for each.
begin;
select plan(5);

select is((select count(*)::int from public.phrases where group_key = 'errors'), 21, 'all error messages are phrases');
select is((select count(*)::int from public.phrases where group_key = 'apps'), 16, 'each of the 8 apps has a name and a description');
select is((select count(*)::int from public.phrases p
           where p.group_key in ('errors', 'apps')
             and not exists (select 1 from public.translations t where t.phrase_key = p.key and t.lang_code = 'km')),
  0, 'every one has a Khmer draft');
select ok(exists (select 1 from public.phrases where key = 'errors.fallback'), 'there is a fallback message');
select is((select english from public.phrases where key = 'apps.contacts_name'), 'Contacts', 'app names keep their English text');

select * from finish();
rollback;
