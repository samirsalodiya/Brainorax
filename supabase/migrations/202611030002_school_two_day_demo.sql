-- Set institution demo workspaces to a 48-hour trial and expire them automatically.
-- Apply after the school demo sandbox migration.

create or replace function public.redeem_school_demo_pass(
  p_code_hash text,
  p_school jsonb,
  p_principal jsonb,
  p_categories text[],
  p_tenant_slug text
) returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_pass public.school_demo_passes%rowtype;
  v_school_id text := p_school->>'id';
  v_user_id uuid := (p_principal->>'id')::uuid;
  v_now timestamptz := now();
  v_expires timestamptz := now() + interval '2 days';
begin
  select * into v_pass from public.school_demo_passes
  where code_hash = p_code_hash for update;
  if not found or v_pass.redeemed_at is not null or v_pass.expires_at <= v_now then
    raise exception using errcode = 'P0001', message = 'DEMO_PASS_INVALID';
  end if;
  if coalesce(array_length(p_categories, 1), 0) = 0
     or exists (select 1 from unnest(p_categories) c where c not in ('Class 9–10','Class 11–12','After Graduate')) then
    raise exception using errcode = 'P0001', message = 'DEMO_CATEGORY_INVALID';
  end if;
  if exists (select 1 from public.schools where lower(email) = lower(p_school->>'email'))
     or exists (select 1 from public.users where phone = p_principal->>'phone') then
    raise exception using errcode = 'P0001', message = 'DEMO_ACCOUNT_EXISTS';
  end if;

  insert into public.schools (
    id,name,principal_name,phone,email,password,password_hash,password_salt,institution_type,
    enabled_categories,seat_limit,status,tenant_slug,plan_code,plan_amount,payment_status,
    subscription_started_at,subscription_ends_at,demo_only,demo_expires_at,created_at
  ) values (
    v_school_id,p_school->>'name',p_school->>'principal_name',p_school->>'phone',lower(p_school->>'email'),null,
    p_school->>'password_hash',p_school->>'password_salt',p_school->>'institution_type',p_categories,5,'active',
    p_tenant_slug,'demo_2day',0,'legacy',v_now,v_expires,true,v_expires,v_now
  );

  insert into public.users (
    id,name,phone,whatsapp,class_grade,email,marketing_consent,partner_sharing_consent,
    data_use_consent,school_name,role,referral_code,referred_by_code,wallet_balance,
    referral_count,pending_referrals,pin,pin_hash,pin_salt,login_password_hash,
    login_password_salt,school_id,created_at
  ) values (
    v_user_id,p_principal->>'name',p_principal->>'phone',p_principal->>'phone','-',lower(p_school->>'email'),
    false,false,false,p_school->>'name','school','',null,0,0,0,null,null,null,
    p_principal->>'password_hash',p_principal->>'password_salt',v_school_id,v_now
  );

  update public.school_demo_passes set redeemed_at = v_now, redeemed_school_id = v_school_id where id = v_pass.id;
  return jsonb_build_object('school_id',v_school_id,'principal_user_id',v_user_id,'demo_expires_at',v_expires);
end;
$$;
revoke all on function public.redeem_school_demo_pass(text,jsonb,jsonb,text[],text) from public, anon, authenticated;
grant execute on function public.redeem_school_demo_pass(text,jsonb,jsonb,text[],text) to service_role;

-- Supabase pg_cron pauses expired demo workspaces every five minutes. The app's
-- API checks also deny access at the expiry timestamp as a fallback.
create extension if not exists pg_cron with schema pg_catalog;
do $$
declare v_job_id bigint;
begin
  select jobid into v_job_id from cron.job where jobname = 'brainorax-expire-school-demos';
  if v_job_id is not null then perform cron.unschedule(v_job_id); end if;
  perform cron.schedule(
    'brainorax-expire-school-demos',
    '*/5 * * * *',
    $job$update public.schools set status = 'paused' where demo_only = true and status = 'active' and demo_expires_at <= now();$job$
  );
end;
$$;
notify pgrst, 'reload schema';
