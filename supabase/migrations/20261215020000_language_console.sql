-- Console: languages. Every change to a language is logged with a reason, and staff with
-- lang.manage can make a language live or send it back to draft from the console.

-- The log shows which language a row is about (languages are keyed by code).
create or replace function private.audit_platform_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_reason   text := private.audit_reason();
  v_old      jsonb := case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end;
  v_new      jsonb := case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end;
  v_row      jsonb := coalesce(v_new, v_old);
  v_business uuid;
begin
  if v_reason is null or length(v_reason) < 3 then
    raise exception 'A reason is required for every platform change'
      using errcode = 'check_violation',
            hint = 'Set it first with set_config(''kami.audit_reason'', ''...'', true).';
  end if;

  if tg_op = 'UPDATE' and v_old = v_new then
    return null;  -- nothing changed, nothing to log
  end if;

  v_business := (v_row ->> 'business_id')::uuid;
  if v_business is null and v_row ? 'subscription_id' then
    select s.business_id into v_business
    from public.subscriptions s
    where s.id = (v_row ->> 'subscription_id')::uuid;
  end if;

  insert into public.platform_audit_log
    (actor_user_id, business_id, action, target_table, target_id, old_value, new_value, reason)
  values
    ((select auth.uid()), v_business, tg_table_name || '.' || lower(tg_op), tg_table_name,
     coalesce(v_row ->> 'id', v_row ->> 'key', v_row ->> 'code', v_row ->> 'user_id', v_row ->> 'plan_id', v_row ->> 'role_id'),
     v_old, v_new, v_reason);
  return null;
end;
$$;
revoke all on function private.audit_platform_change() from public;

create trigger languages_audit
  after insert or update or delete on public.languages
  for each row execute function private.audit_platform_change();

-- Make a language live, or move it back to draft. SECURITY INVOKER on purpose: the caller's
-- own rights apply, so RLS (lang.manage, two-factor) decides. The function only sets the reason.
create or replace function public.platform_set_language_status(p_code text, p_live boolean, p_reason text)
returns void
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

  update public.languages
     set status = case when p_live then 'live'::public.language_status else 'draft'::public.language_status end
   where code = p_code and not is_source
     and status = case when p_live then 'draft'::public.language_status else 'live'::public.language_status end;
  get diagnostics v_rows = row_count;
  perform set_config('kami.audit_reason', '', true);

  if v_rows = 0 then
    raise exception 'Nothing to change: the language is missing, already in that state, or you may not change it'
      using errcode = 'no_data_found';
  end if;
end;
$$;
revoke all on function public.platform_set_language_status(text, boolean, text) from public, anon;
grant execute on function public.platform_set_language_status(text, boolean, text) to authenticated;
