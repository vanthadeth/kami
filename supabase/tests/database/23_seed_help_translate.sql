-- The Help translate page text is in the database, with Khmer for each.
begin;
select plan(2);

select is((select count(*)::int from public.phrases where group_key = 'translate'), 28, 'the page text is phrases');
select is((select count(*)::int from public.phrases p
           where (p.group_key = 'translate' or p.key = 'home.helpTranslate')
             and not exists (select 1 from public.translations t where t.phrase_key = p.key and t.lang_code = 'km')),
  0, 'every one has a Khmer draft');

select * from finish();
rollback;
