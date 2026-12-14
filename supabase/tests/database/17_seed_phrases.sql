-- Today's page text is in the database, with Khmer for every phrase.
begin;
select plan(6);

select ok((select count(*) from public.phrases) >= 500, 'all page text is in the database');
select is((select count(*)::int from public.phrases p
           where not exists (select 1 from public.translations t where t.phrase_key = p.key and t.lang_code = 'km')),
  0, 'every phrase has a Khmer draft');
select is((select english from public.phrases where key = 'common.opening'), 'Opening, please wait.',
  'shared words live in Common');
select is((select count(*)::int from public.phrases where key = 'home.opening'), 0,
  'and not again on each page');
select is((select english from public.phrases where key = 'users.count_one'), '{m} user',
  'the singular form has its own phrase');
select is((select count(*)::int from public.phrase_groups g
           where g.key <> 'errors' and not exists (select 1 from public.phrases p where p.group_key = g.key)),
  0, 'every page group has phrases');

select * from finish();
rollback;
