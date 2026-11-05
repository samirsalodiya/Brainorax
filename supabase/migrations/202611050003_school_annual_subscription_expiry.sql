-- Pause paid institution workspaces after their annual term ends.
-- Principal accounts and workspace data remain intact so the same institution
-- can sign in to /school/upgrade and renew.

create extension if not exists pg_cron with schema pg_catalog;

do $$
declare
  existing_job bigint;
begin
  select jobid into existing_job
  from cron.job
  where jobname = 'brainorax-expire-school-subscriptions';

  if existing_job is not null then
    perform cron.unschedule(existing_job);
  end if;

  perform cron.schedule(
    'brainorax-expire-school-subscriptions',
    '*/5 * * * *',
    $job$
      update public.schools
      set status = 'paused'
      where demo_only = false
        and payment_status in ('paid', 'pending')
        and status = 'active'
        and subscription_ends_at is not null
        and subscription_ends_at <= now();
    $job$
  );
end;
$$;

notify pgrst, 'reload schema';
