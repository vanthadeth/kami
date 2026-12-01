-- Daily job: a trial that is past its end date plus grace days becomes 'expired'.
-- Each change is written to the Platform log (platform_audit_log) with a reason.

create function private.expire_trials() returns int
language plpgsql security definer set search_path = '' as $$
declare
  v_count int;
begin
  perform set_config('kami.audit_reason', 'Trial and grace period ended', true);
  update public.subscriptions s
     set status = 'expired'
   where s.status = 'trialing'
     and s.trial_ends_at is not null
     and now() > s.trial_ends_at + make_interval(days => s.grace_days);
  get diagnostics v_count = row_count;
  perform set_config('kami.audit_reason', '', true);
  return v_count;
end $$;

revoke all on function private.expire_trials() from public, anon, authenticated;

-- Schedule it every day at 01:00 UTC when pg_cron is available (it is on Supabase;
-- plain Postgres used by the local tests does not have it, so skip quietly there).
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.unschedule(jobid) from cron.job where jobname = 'expire-trials';
    perform cron.schedule('expire-trials', '0 1 * * *', 'select private.expire_trials()');
  end if;
end $$;
