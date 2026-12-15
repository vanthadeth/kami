-- Translations: suggestions and votes.
-- Any signed-in person can suggest better text for a phrase in a live language and vote on
-- other people's suggestions (one vote each, never on their own). People see who voted how
-- many ways, never who suggested. Staff with lang.manage publish or dismiss suggestions.

create type public.suggestion_status as enum ('open', 'published', 'dismissed');

create table public.translation_suggestions (
  id           uuid primary key default gen_random_uuid(),
  phrase_key   text not null references public.phrases (key) on update cascade on delete cascade,
  lang_code    text not null references public.languages (code) on update cascade on delete cascade,
  text         text not null check (length(btrim(text)) between 1 and 1000),
  suggested_by uuid not null references auth.users (id) on delete cascade,
  status       public.suggestion_status not null default 'open',
  decided_by   uuid references auth.users (id) on delete set null,
  decided_at   timestamptz,
  created_at   timestamptz not null default now()
);
comment on table public.translation_suggestions is 'People suggest better text for a phrase. Staff publish (it becomes the translation, source community) or dismiss.';
-- one open suggestion per person and phrase
create unique index translation_suggestions_one_open
  on public.translation_suggestions (phrase_key, lang_code, suggested_by) where status = 'open';
create index translation_suggestions_open_idx on public.translation_suggestions (lang_code, status);
create index translation_suggestions_by_idx on public.translation_suggestions (suggested_by);

create table public.translation_votes (
  suggestion_id uuid not null references public.translation_suggestions (id) on delete cascade,
  user_id       uuid not null references auth.users (id) on delete cascade,
  value         smallint not null check (value in (1, -1)),  -- 1 = better, -1 = not better
  created_at    timestamptz not null default now(),
  primary key (suggestion_id, user_id)
);
create index translation_votes_user_idx on public.translation_votes (user_id);

-- A person can have at most 100 open suggestions: a cheap guard against spam.
create or replace function private.limit_open_suggestions()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from public.translation_suggestions where suggested_by = new.suggested_by and status = 'open') >= 100 then
    raise exception 'You have many suggestions waiting. Please wait until some are reviewed.' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
revoke all on function private.limit_open_suggestions() from public;
create trigger translation_suggestions_limit before insert on public.translation_suggestions
  for each row execute function private.limit_open_suggestions();

-- May this person vote on this suggestion? It must be open, in a live language, and not their own.
create or replace function private.can_vote(p_suggestion uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.translation_suggestions s
    join public.languages l on l.code = s.lang_code
    where s.id = p_suggestion and s.status = 'open' and l.status = 'live' and not l.is_source
      and s.suggested_by <> (select auth.uid())
  );
$$;
revoke all on function private.can_vote(uuid) from public;
grant execute on function private.can_vote(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table public.translation_suggestions enable row level security;
alter table public.translation_votes enable row level security;
revoke all on public.translation_suggestions, public.translation_votes from anon, authenticated;
grant select, insert, update, delete on public.translation_suggestions to authenticated;
grant select, insert, update, delete on public.translation_votes to authenticated;

-- People see their own suggestions; translation managers see all.
create policy "read own or managed suggestions" on public.translation_suggestions
  for select to authenticated
  using (suggested_by = (select auth.uid()) or (select private.can_manage_translations()));
create policy "suggest in live languages" on public.translation_suggestions
  for insert to authenticated
  with check (
    suggested_by = (select auth.uid()) and status = 'open' and decided_by is null
    and exists (select 1 from public.languages l where l.code = lang_code and l.status = 'live' and not l.is_source)
  );
create policy "managers decide suggestions" on public.translation_suggestions
  for update to authenticated
  using ((select private.can_manage_translations()))
  with check ((select private.can_manage_translations()));
create policy "withdraw own open suggestion" on public.translation_suggestions
  for delete to authenticated
  using (suggested_by = (select auth.uid()) and status = 'open');

create policy "read own or managed votes" on public.translation_votes
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.can_manage_translations()));
create policy "vote on open suggestions" on public.translation_votes
  for insert to authenticated
  with check (user_id = (select auth.uid()) and (select private.can_vote(suggestion_id)));
create policy "change own vote" on public.translation_votes
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and (select private.can_vote(suggestion_id)));
create policy "remove own vote" on public.translation_votes
  for delete to authenticated using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- For everyone signed in: suggest, vote, and read what others suggested (no names)
-- ---------------------------------------------------------------------------

create or replace function public.suggest_translation(p_key text, p_lang text, p_text text)
returns uuid
language sql
security invoker
set search_path = ''
as $$
  insert into public.translation_suggestions (phrase_key, lang_code, text, suggested_by)
  values (p_key, p_lang, btrim(p_text), (select auth.uid()))
  returning id;
$$;

-- p_value: 1 better, -1 not better, 0 remove my vote.
create or replace function public.vote_translation(p_suggestion uuid, p_value int)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if p_value = 0 then
    delete from public.translation_votes where suggestion_id = p_suggestion and user_id = (select auth.uid());
  elsif p_value in (1, -1) then
    insert into public.translation_votes (suggestion_id, user_id, value)
    values (p_suggestion, (select auth.uid()), p_value)
    on conflict (suggestion_id, user_id) do update set value = excluded.value;
  else
    raise exception 'A vote is 1, -1 or 0' using errcode = 'check_violation';
  end if;
end;
$$;

-- Open suggestions from other people in a live language, with vote counts and my own vote.
create or replace function public.list_translation_suggestions(p_lang text)
returns table (id uuid, phrase_key text, english text, current_text text, text text, up int, down int, my_vote int)
language sql
stable
security definer
set search_path = ''
as $$
  select s.id, s.phrase_key, p.english, t.text, s.text,
         (select count(*)::int from public.translation_votes v where v.suggestion_id = s.id and v.value = 1),
         (select count(*)::int from public.translation_votes v where v.suggestion_id = s.id and v.value = -1),
         coalesce((select v.value::int from public.translation_votes v where v.suggestion_id = s.id and v.user_id = (select auth.uid())), 0)
  from public.translation_suggestions s
  join public.languages l on l.code = s.lang_code and l.status = 'live' and not l.is_source
  join public.phrases p on p.key = s.phrase_key
  left join public.translations t on t.phrase_key = s.phrase_key and t.lang_code = s.lang_code
  where (select auth.uid()) is not null and s.lang_code = p_lang and s.status = 'open'
    and s.suggested_by <> (select auth.uid())
  order by 6 - 7 desc, s.created_at desc
  limit 50;
$$;

-- My own suggestions and what became of them.
create or replace function public.my_translation_suggestions(p_lang text)
returns table (id uuid, phrase_key text, english text, text text, status text, up int, down int, created_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select s.id, s.phrase_key, p.english, s.text, s.status::text,
         (select count(*)::int from public.translation_votes v where v.suggestion_id = s.id and v.value = 1),
         (select count(*)::int from public.translation_votes v where v.suggestion_id = s.id and v.value = -1),
         s.created_at
  from public.translation_suggestions s
  join public.phrases p on p.key = s.phrase_key
  where s.suggested_by = (select auth.uid()) and s.lang_code = p_lang
  order by s.created_at desc
  limit 100;
$$;

-- ---------------------------------------------------------------------------
-- For translation managers (console)
-- ---------------------------------------------------------------------------

create or replace function public.platform_list_suggestions(p_lang text default null)
returns table (id uuid, phrase_key text, group_key text, lang_code text, english text, current_text text, text text,
               author text, up int, down int, created_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.can_manage_translations() then
    raise exception 'Only translation managers can list suggestions' using errcode = 'insufficient_privilege';
  end if;
  return query
  select s.id, s.phrase_key, p.group_key, s.lang_code, p.english, t.text, s.text,
         coalesce(nullif(btrim(up.display_name), ''), 'Someone'),
         (select count(*)::int from public.translation_votes v where v.suggestion_id = s.id and v.value = 1),
         (select count(*)::int from public.translation_votes v where v.suggestion_id = s.id and v.value = -1),
         s.created_at
  from public.translation_suggestions s
  join public.phrases p on p.key = s.phrase_key
  left join public.translations t on t.phrase_key = s.phrase_key and t.lang_code = s.lang_code
  left join public.user_profiles up on up.user_id = s.suggested_by
  where s.status = 'open' and (p_lang is null or s.lang_code = p_lang)
  order by 9 - 10 desc, s.created_at;
end;
$$;

-- Publish (the text becomes the translation, source community) or dismiss a suggestion.
-- SECURITY INVOKER: only managers can update suggestions. Publishing dismisses the other open
-- suggestions for the same phrase. One log row records the decision.
create or replace function public.platform_decide_suggestion(p_id uuid, p_publish boolean)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  s record;
  v_rows int;
begin
  select * into s from public.translation_suggestions where id = p_id and status = 'open';
  if not found then
    raise exception 'Nothing to decide: the suggestion is missing or already decided' using errcode = 'no_data_found';
  end if;
  perform set_config('kami.audit_reason',
    case when p_publish then 'Published suggestion for ' else 'Dismissed suggestion for ' end || s.phrase_key || ' (' || s.lang_code || ')', true);

  update public.translation_suggestions
     set status = case when p_publish then 'published'::public.suggestion_status else 'dismissed'::public.suggestion_status end,
         decided_by = (select auth.uid()), decided_at = now()
   where id = p_id and status = 'open';
  get diagnostics v_rows = row_count;
  if v_rows = 0 then
    perform set_config('kami.audit_reason', '', true);
    raise exception 'You may not decide suggestions' using errcode = 'insufficient_privilege';
  end if;

  if p_publish then
    insert into public.translations (phrase_key, lang_code, text, source, updated_by)
    values (s.phrase_key, s.lang_code, s.text, 'community', (select auth.uid()))
    on conflict (phrase_key, lang_code) do update
      set text = excluded.text, source = 'community', updated_by = excluded.updated_by;
    update public.translation_suggestions
       set status = 'dismissed', decided_by = (select auth.uid()), decided_at = now()
     where phrase_key = s.phrase_key and lang_code = s.lang_code and status = 'open';
  end if;

  update public.languages set last_translated_at = clock_timestamp() where code = s.lang_code and not is_source;
  perform set_config('kami.audit_reason', '', true);
end;
$$;

revoke all on function public.suggest_translation(text, text, text), public.vote_translation(uuid, int),
  public.list_translation_suggestions(text), public.my_translation_suggestions(text),
  public.platform_list_suggestions(text), public.platform_decide_suggestion(uuid, boolean) from public, anon;
grant execute on function public.suggest_translation(text, text, text), public.vote_translation(uuid, int),
  public.list_translation_suggestions(text), public.my_translation_suggestions(text),
  public.platform_list_suggestions(text), public.platform_decide_suggestion(uuid, boolean) to authenticated;
