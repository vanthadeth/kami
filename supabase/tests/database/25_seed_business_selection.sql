-- The business selection page text is in the database, with a Khmer draft for each.
begin;
select plan(1);

select is((select count(*)::int from public.phrases p
           where p.key in ('home.latest','home.others','home.openBiz','home.openRO','home.createHint','home.trialLeft','home.trialLeft_one','home.graceLeft','home.graceLeft_one','home.readOnly','home.paused','home.paid')
             and exists (select 1 from public.translations t where t.phrase_key = p.key and t.lang_code = 'km')), 12, 'all 12 phrases have a Khmer draft');

select * from finish();
rollback;
