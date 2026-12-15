-- Console: the Phrases editor. Read phrases with their text in one language, count them per
-- page, and save one phrase's text. SECURITY INVOKER: the caller's own rights apply (lang.manage).

-- Phrases of one page (or, with a search text, of every page) with the text in p_lang.
-- p_filter: 'all', 'review' (machine text a person has not read) or 'missing' (no text yet,
-- or the English was kept).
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
         or (p_filter = 'missing' and (t.phrase_key is null or t.source = 'english_copy')))
    and (coalesce(p_q, '') = ''
         or strpos(lower(p.key), lower(p_q)) > 0
         or strpos(lower(p.english), lower(p_q)) > 0
         or strpos(lower(coalesce(t.text, '')), lower(p_q)) > 0)
  order by p.key
  limit 300;
$$;

-- One row per page group: how many phrases, how many are missing or still to review.
create or replace function public.platform_phrase_group_counts(p_lang text)
returns table (group_key text, label text, total int, missing int, review int)
language sql
stable
security invoker
set search_path = ''
as $$
  select g.key, g.label, count(p.key)::int,
         (count(p.key) filter (where t.phrase_key is null or t.source = 'english_copy'))::int,
         (count(p.key) filter (where t.source = 'machine'))::int
  from public.phrase_groups g
  left join public.phrases p on p.group_key = g.key
  left join public.translations t on t.phrase_key = p.key and t.lang_code = p_lang
  group by g.key, g.label, g.sort_order
  order by g.sort_order;
$$;

-- Save one phrase's text as reviewed (source: admin). Empty text removes it, so the English
-- shows again. Saving the same text marks machine text as reviewed. The log gets one row.
create or replace function public.platform_save_phrase(p_lang text, p_key text, p_text text)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_text text := btrim(coalesce(p_text, ''));
  v_rows int;
begin
  perform set_config('kami.audit_reason', 'Edited ' || p_key || ' (' || p_lang || ')', true);
  if v_text = '' then
    delete from public.translations where phrase_key = p_key and lang_code = p_lang;
  else
    insert into public.translations (phrase_key, lang_code, text, source, updated_by)
    values (p_key, p_lang, v_text, 'admin', (select auth.uid()))
    on conflict (phrase_key, lang_code) do update
      set text = excluded.text, source = 'admin', updated_by = excluded.updated_by;
  end if;
  -- touch the language so the platform log records the edit; this also proves the caller may manage it
  update public.languages set last_translated_at = clock_timestamp() where code = p_lang and not is_source;
  get diagnostics v_rows = row_count;
  perform set_config('kami.audit_reason', '', true);
  if v_rows = 0 then
    raise exception 'Nothing saved: the language is missing or you may not change it' using errcode = 'no_data_found';
  end if;
end;
$$;

revoke all on function public.platform_phrase_rows(text, text, text, text),
  public.platform_phrase_group_counts(text), public.platform_save_phrase(text, text, text) from public, anon;
grant execute on function public.platform_phrase_rows(text, text, text, text),
  public.platform_phrase_group_counts(text), public.platform_save_phrase(text, text, text) to authenticated;
