-- Translations, chunk 1: languages, phrase groups, phrases and translations.
--
-- English is the master text: it lives in phrases.english (and stays in the code as a
-- fallback). Every other language is stored in translations, one row per phrase and
-- language. A phrase with no translation shows in English, so a page never breaks.
-- A new language starts as a draft that only translation managers see; it goes live
-- once reviewed. Suggestions and votes come in a later chunk.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create type public.language_status as enum ('draft', 'live');

create table public.languages (
  code        text primary key check (code ~ '^[a-z]{2,3}(-[A-Z]{2})?$'),  -- en, km, zh-CN
  name        text not null check (length(btrim(name)) between 1 and 60),          -- English name: Khmer
  native_name text not null check (length(btrim(native_name)) between 1 and 60),   -- ខ្មែរ
  status      public.language_status not null default 'draft',
  is_source   boolean not null default false,  -- English: the master text, no translation rows
  sort_order  int not null default 100,
  created_by  uuid references auth.users (id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
comment on table public.languages is 'Languages people can pick. Draft languages are visible to translation managers only.';
create unique index languages_one_source on public.languages ((true)) where is_source;
-- The source language is always live.
alter table public.languages add constraint languages_source_is_live check (not is_source or status = 'live');

create type public.phrase_group_kind as enum ('common', 'page');

create table public.phrase_groups (
  key        text primary key check (key ~ '^[a-z][a-z0-9_]*$'),
  kind       public.phrase_group_kind not null,
  label      text not null check (length(btrim(label)) between 1 and 60),
  sort_order int not null default 100
);
comment on table public.phrase_groups is
  'Groups of phrases: "common" words used on many pages, and one group per page or tab.';

create table public.phrases (
  key        text primary key check (key ~ '^[a-z][a-z0-9_]*\.[a-zA-Z0-9_]+$'),  -- group.name, like signin.title
  group_key  text not null references public.phrase_groups (key) on update cascade,
  english    text not null check (length(btrim(english)) > 0),
  note       text,  -- a hint for translators: where it shows, what it means
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- the key starts with its group
  constraint phrases_key_in_group check (split_part(key, '.', 1) = group_key)
);
create index phrases_group_idx on public.phrases (group_key);

create type public.translation_source as enum ('machine', 'english_copy', 'admin', 'community');

create table public.translations (
  phrase_key text not null references public.phrases (key) on update cascade on delete cascade,
  lang_code  text not null references public.languages (code) on update cascade on delete cascade,
  text       text not null check (length(btrim(text)) > 0),
  source     public.translation_source not null default 'admin',
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (phrase_key, lang_code)
);
comment on column public.translations.source is
  'machine: filled by machine translation; english_copy: kept the English text; admin: set by a manager; community: an accepted suggestion.';
create index translations_lang_idx on public.translations (lang_code);

-- No translation rows for the source language (English lives in phrases.english).
create or replace function private.forbid_source_translation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if exists (select 1 from public.languages l where l.code = new.lang_code and l.is_source) then
    raise exception 'English is the master text. Change the phrase instead.'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
revoke all on function private.forbid_source_translation() from public;

create trigger translations_not_source before insert or update on public.translations
  for each row execute function private.forbid_source_translation();

create trigger languages_updated_at before update on public.languages
  for each row execute function private.set_updated_at();
create trigger phrases_updated_at before update on public.phrases
  for each row execute function private.set_updated_at();
create trigger translations_updated_at before update on public.translations
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------------
-- Console permission
-- ---------------------------------------------------------------------------

select set_config('kami.audit_reason', 'Add translation management permission', true);

insert into public.platform_permissions (key, label, group_name, sort_order) values
  ('lang.manage', 'Manage languages and translations', 'System', 105);

insert into public.platform_role_permissions (role_id, permission_key)
select r.id, 'lang.manage' from public.platform_roles r where r.key = 'operations';

select set_config('kami.audit_reason', '', true);

-- True when the current person may manage languages and translations.
create or replace function private.can_manage_translations()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.has_platform_permission('lang.manage');
$$;
revoke all on function private.can_manage_translations() from public;
grant execute on function private.can_manage_translations() to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Seed: English (source) and Khmer, plus the groups that match today's pages.
-- ---------------------------------------------------------------------------

insert into public.languages (code, name, native_name, status, is_source, sort_order) values
  ('en', 'English', 'English', 'live', true,  10),
  ('km', 'Khmer',   'ខ្មែរ',    'live', false, 20);

insert into public.phrase_groups (key, kind, label, sort_order) values
  ('common',       'common', 'Common',            10),
  ('signin',       'page',   'Sign-in',           20),
  ('home',         'page',   'Home',              30),
  ('wizard',       'page',   'Create business',   40),
  ('launcher',     'page',   'Business home',     50),
  ('users',        'page',   'Users',             60),
  ('subscription', 'page',   'Subscription',      70),
  ('join',         'page',   'Join invite',       80),
  ('profile',      'page',   'My profile',        90),
  ('security',     'page',   'Security',         100),
  ('errors',       'page',   'Error messages',   110);

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------

alter table public.languages     enable row level security;
alter table public.phrase_groups enable row level security;
alter table public.phrases       enable row level security;
alter table public.translations  enable row level security;

revoke all on public.languages, public.phrase_groups, public.phrases, public.translations
  from anon, authenticated;
grant select on public.languages, public.phrase_groups, public.phrases, public.translations
  to anon, authenticated;
grant insert, update, delete on public.languages, public.phrase_groups, public.phrases, public.translations
  to authenticated;

-- Everyone (signed in or not, since the sign-in page needs them) reads live languages;
-- managers also see drafts.
create policy "visitors read live languages" on public.languages
  for select to anon using (status = 'live');
create policy "read live languages" on public.languages
  for select to authenticated
  using (status = 'live' or (select private.can_manage_translations()));
create policy "read groups" on public.phrase_groups
  for select to anon, authenticated using (true);
create policy "read phrases" on public.phrases
  for select to anon, authenticated using (true);
create policy "visitors read live translations" on public.translations
  for select to anon
  using (exists (select 1 from public.languages l where l.code = lang_code and l.status = 'live'));
create policy "read live translations" on public.translations
  for select to authenticated
  using (
    exists (select 1 from public.languages l where l.code = lang_code and l.status = 'live')
    or (select private.can_manage_translations())
  );

-- Only managers change anything. The source language row cannot be removed.
create policy "managers add languages" on public.languages
  for insert to authenticated with check ((select private.can_manage_translations()));
create policy "managers edit languages" on public.languages
  for update to authenticated
  using ((select private.can_manage_translations()))
  with check ((select private.can_manage_translations()));
create policy "managers remove languages" on public.languages
  for delete to authenticated using ((select private.can_manage_translations()) and not is_source);

create policy "managers add groups" on public.phrase_groups
  for insert to authenticated with check ((select private.can_manage_translations()));
create policy "managers edit groups" on public.phrase_groups
  for update to authenticated
  using ((select private.can_manage_translations()))
  with check ((select private.can_manage_translations()));
create policy "managers remove groups" on public.phrase_groups
  for delete to authenticated using ((select private.can_manage_translations()));

create policy "managers add phrases" on public.phrases
  for insert to authenticated with check ((select private.can_manage_translations()));
create policy "managers edit phrases" on public.phrases
  for update to authenticated
  using ((select private.can_manage_translations()))
  with check ((select private.can_manage_translations()));
create policy "managers remove phrases" on public.phrases
  for delete to authenticated using ((select private.can_manage_translations()));

create policy "managers add translations" on public.translations
  for insert to authenticated with check ((select private.can_manage_translations()));
create policy "managers edit translations" on public.translations
  for update to authenticated
  using ((select private.can_manage_translations()))
  with check ((select private.can_manage_translations()));
create policy "managers remove translations" on public.translations
  for delete to authenticated using ((select private.can_manage_translations()));
