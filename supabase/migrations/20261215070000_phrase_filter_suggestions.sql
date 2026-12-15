-- Console Phrases editor: the "Has suggestions" filter shows phrases with an open suggestion.
-- Same function as before with one more filter value.
create or replace function public.platform_phrase_rows(p_lang text, p_group text, p_filter text, p_q text)
returns table (key text, group_key text, english text, note text, text text, source text)
language sql
stable
security invoker
set search_path = ''
as $$
  select p.key, p.group_key, p.english, p.note, t.text, t.source::text
  from public.phrases p
  left join public.translations t on t.phrase_key = p.key and t.lang_code = p_lang
  where (p_group is null or p_group = '' or coalesce(p_q, '') <> '' or p.group_key = p_group)
    and (p_filter = 'all'
         or (p_filter = 'review' and t.source = 'machine')
         or (p_filter = 'missing' and (t.phrase_key is null or t.source = 'english_copy'))
         or (p_filter = 'suggestions' and exists (
               select 1 from public.translation_suggestions s
               where s.phrase_key = p.key and s.lang_code = p_lang and s.status = 'open')))
    and (coalesce(p_q, '') = ''
         or strpos(lower(p.key), lower(p_q)) > 0
         or strpos(lower(p.english), lower(p_q)) > 0
         or strpos(lower(coalesce(t.text, '')), lower(p_q)) > 0)
  order by p.key
  limit 300;
$$;
