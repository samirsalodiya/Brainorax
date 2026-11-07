-- Seven-day renewal grace for paid and complimentary school subscriptions.
-- Accounts and saved results are retained when the workspace pauses.

create extension if not exists pg_cron with schema pg_catalog;

do $$
declare v_job_id bigint;
begin
  select jobid into v_job_id from cron.job where jobname = 'brainorax-expire-school-subscriptions';
  if v_job_id is not null then perform cron.unschedule(v_job_id); end if;
  perform cron.schedule(
    'brainorax-expire-school-subscriptions',
    '*/5 * * * *',
    $job$
      update public.schools
      set status = 'paused'
      where demo_only = false
        and payment_status in ('paid', 'pending', 'complimentary')
        and status = 'active'
        and subscription_ends_at is not null
        and subscription_ends_at + interval '7 days' <= now();
    $job$
  );
end;
$$;

create or replace function public.redeem_school_student_offline_code(
  p_school_id text, p_student_user_id text, p_code_hash text
) returns timestamptz
language plpgsql security definer set search_path=public,pg_temp as $$
declare v_code public.school_student_offline_access_codes%rowtype;
        v_school public.schools%rowtype; v_expiry timestamptz;
begin
  select * into v_school from public.schools where id=p_school_id for update;
  if not found or v_school.status <> 'active' or v_school.demo_only
     or v_school.payment_status not in ('paid','complimentary')
     or (v_school.subscription_ends_at is not null and v_school.subscription_ends_at + interval '7 days' <= now()) then
    raise exception using errcode='P0001',message='SCHOOL_PLAN_INACTIVE';
  end if;
  if not exists(select 1 from public.users where id=p_student_user_id and school_id=p_school_id and role='student') then
    raise exception using errcode='P0001',message='STUDENT_MISMATCH';
  end if;
  if exists(select 1 from public.school_student_access_payments where school_id=p_school_id and student_user_id=p_student_user_id and status='paid' and (expires_at is null or expires_at>now())) then
    raise exception using errcode='P0001',message='STUDENT_ACCESS_ALREADY_ACTIVE';
  end if;
  select * into v_code from public.school_student_offline_access_codes
    where code_hash=p_code_hash and school_id=p_school_id and student_user_id=p_student_user_id for update;
  if not found or v_code.redeemed_at is not null or v_code.code_expires_at <= now() then
    raise exception using errcode='P0001',message='CODE_INVALID_OR_USED';
  end if;
  v_expiry := least(now() + interval '6 months',coalesce(v_school.subscription_ends_at + interval '7 days',now() + interval '6 months'));
  insert into public.school_student_access_payments(school_id,student_user_id,order_id,amount_paise,status,paid_at,expires_at,payment_source,payment_reference)
  values(p_school_id,p_student_user_id,'offline:'||v_code.id::text,v_code.amount_paise,'paid',now(),v_expiry,'offline',v_code.payment_reference)
  on conflict (order_id) do update set status='paid',paid_at=excluded.paid_at,expires_at=excluded.expires_at;
  update public.school_student_offline_access_codes set redeemed_at=now(),entitlement_expires_at=v_expiry where id=v_code.id;
  return v_expiry;
end $$;

revoke all on function public.redeem_school_student_offline_code(text,text,text) from public,anon,authenticated;
grant execute on function public.redeem_school_student_offline_code(text,text,text) to service_role;

notify pgrst,'reload schema';
