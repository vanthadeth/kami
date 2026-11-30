-- Console: suspend and reactivate a business, with a reason.
-- SECURITY INVOKER on purpose: the caller's own rights apply, so RLS and the subscription
-- guard (biz.suspend + two-factor) decide. The function only sets the reason for the log.

create or replace function public.platform_set_business_suspended(p_business_id uuid, p_suspend boolean, p_reason text)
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

  if p_suspend then
    update public.subscriptions
       set status_before_suspend = status, status = 'suspended'
     where business_id = p_business_id and status <> 'suspended';
  else
    update public.subscriptions
       set status = status_before_suspend, status_before_suspend = null
     where business_id = p_business_id and status = 'suspended';
  end if;
  get diagnostics v_rows = row_count;
  perform set_config('kami.audit_reason', '', true);

  if v_rows = 0 then
    raise exception 'Nothing to change: the business is missing, already in that state, or you may not change it'
      using errcode = 'no_data_found';
  end if;
end;
$$;
revoke all on function public.platform_set_business_suspended(uuid, boolean, text) from public, anon;
grant execute on function public.platform_set_business_suspended(uuid, boolean, text) to authenticated;
