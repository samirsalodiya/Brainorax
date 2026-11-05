-- Let an institution start its own 48-hour demo and keep the principal account
-- available after expiry so the same workspace can be upgraded.

create or replace function public.create_school_self_serve_demo(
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
  v_school_id text := p_school->>'id';
  v_user_id uuid := (p_principal->>'id')::uuid;
  v_email text := lower(trim(p_school->>'email'));
  v_phone text := p_principal->>'phone';
  v_now timestamptz := now();
  v_expires timestamptz := now() + interval '48 hours';
begin
  -- Serialize registrations sharing a contact identity before checking duplicates.
  perform pg_advisory_xact_lock(hashtext(v_email));
  perform pg_advisory_xact_lock(hashtext(v_phone));

  if not (p_school->>'institution_type' = any(array['school','college','university']))
     or coalesce(array_length(p_categories, 1), 0) = 0
     or exists (select 1 from unnest(p_categories) c where c not in ('Class 9–10','Class 11–12','After Graduate')) then
    raise exception using errcode = 'P0001', message = 'SCHOOL_DEMO_DETAILS_INVALID';
  end if;
  if exists (select 1 from public.schools where lower(email) = v_email)
     or exists (select 1 from public.users where phone = v_phone) then
    raise exception using errcode = 'P0001', message = 'SCHOOL_DEMO_ACCOUNT_EXISTS';
  end if;

  insert into public.schools (
    id,name,principal_name,phone,email,password,password_hash,password_salt,institution_type,
    enabled_categories,seat_limit,status,tenant_slug,plan_code,plan_amount,payment_status,
    subscription_started_at,subscription_ends_at,demo_only,demo_expires_at,created_at
  ) values (
    v_school_id,p_school->>'name',p_school->>'principal_name',p_school->>'phone',v_email,null,
    p_school->>'password_hash',p_school->>'password_salt',p_school->>'institution_type',p_categories,5,'active',
    p_tenant_slug,'demo_2day',0,'legacy',v_now,v_expires,true,v_expires,v_now
  );

  insert into public.users (
    id,name,phone,whatsapp,class_grade,email,marketing_consent,partner_sharing_consent,
    data_use_consent,school_name,role,referral_code,referred_by_code,wallet_balance,
    referral_count,pending_referrals,pin,pin_hash,pin_salt,login_password_hash,
    login_password_salt,school_id,created_at
  ) values (
    v_user_id,p_principal->>'name',v_phone,v_phone,'-',v_email,
    false,false,false,p_school->>'name','school','',null,0,0,0,null,null,null,
    p_principal->>'password_hash',p_principal->>'password_salt',v_school_id,v_now
  );

  return jsonb_build_object('school_id',v_school_id,'principal_user_id',v_user_id,'demo_expires_at',v_expires);
end;
$$;
revoke all on function public.create_school_self_serve_demo(jsonb,jsonb,text[],text) from public, anon, authenticated;
grant execute on function public.create_school_self_serve_demo(jsonb,jsonb,text[],text) to service_role;

notify pgrst, 'reload schema';
