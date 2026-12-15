-- Console: add a language and save machine translations for it.
-- All functions are SECURITY INVOKER on purpose: the caller's own rights apply, so RLS
-- (lang.manage, two-factor) decides. They only set the reason that goes to the platform log.

alter table public.languages add column last_translated_at timestamptz;
comment on column public.languages.last_translated_at is 'When translations were last saved in bulk for this language (touching it puts the batch in the platform log).';

-- Add a new language as a draft.
create or replace function public.platform_add_language(p_code text, p_name text, p_native_name text, p_reason text)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if p_reason is null or length(btrim(p_reason)) < 3 then
    raise exception 'A reason is required' using errcode = 'check_violation';
  end if;
  perform set_config('kami.audit_reason', btrim(p_reason), true);
  insert into public.languages (code, name, native_name, status, sort_order, created_by)
  values (p_code, btrim(p_name), btrim(p_native_name), 'draft',
          coalesce((select max(sort_order) from public.languages), 0) + 10, (select auth.uid()));
  perform set_config('kami.audit_reason', '', true);
end;
$$;

-- The next phrases that have no translation yet in a language (oldest key first).
create or replace function public.platform_untranslated_phrases(p_code text, p_limit int default 30)
returns table (key text, english text, note text)
language sql
stable
security invoker
set search_path = ''
as $$
  select p.key, p.english, p.note
  from public.phrases p
  where not exists (select 1 from public.translations t where t.phrase_key = p.key and t.lang_code = p_code)
  order by p.key
  limit least(greatest(p_limit, 1), 100);
$$;

create or replace function public.platform_untranslated_count(p_code text)
returns int
language sql
stable
security invoker
set search_path = ''
as $$
  select count(*)::int from public.phrases p
  where not exists (select 1 from public.translations t where t.phrase_key = p.key and t.lang_code = p_code);
$$;

-- Save a batch: p_items is [{"key": "...", "text": "...", "source": "machine" | "english_copy"}].
-- Existing translations are never overwritten. One log row records the batch and its reason.
create or replace function public.platform_save_translations(p_code text, p_items jsonb, p_reason text)
returns int
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_rows int;
begin
  if p_reason is null or length(btrim(p_reason)) < 3 then
    raise exception 'A reason is required' using errcode = 'check_violation';
  end if;
  perform set_config('kami.audit_reason', btrim(p_reason), true);

  insert into public.translations (phrase_key, lang_code, text, source, updated_by)
  select i.key, p_code, i.text, i.source::public.translation_source, (select auth.uid())
  from jsonb_to_recordset(p_items) as i(key text, text text, source text)
  on conflict (phrase_key, lang_code) do nothing;
  get diagnostics v_rows = row_count;

  -- touch the language so the platform log records the batch
  update public.languages set last_translated_at = clock_timestamp() where code = p_code and not is_source;
  perform set_config('kami.audit_reason', '', true);
  return v_rows;
end;
$$;

revoke all on function public.platform_add_language(text, text, text, text),
  public.platform_untranslated_phrases(text, int),
  public.platform_untranslated_count(text),
  public.platform_save_translations(text, jsonb, text) from public, anon;
grant execute on function public.platform_add_language(text, text, text, text),
  public.platform_untranslated_phrases(text, int),
  public.platform_untranslated_count(text),
  public.platform_save_translations(text, jsonb, text) to authenticated;
