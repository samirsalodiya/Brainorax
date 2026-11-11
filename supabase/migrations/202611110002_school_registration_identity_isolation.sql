-- Institution principals are separate identities from Brainorax learner accounts.
-- Only a normalized institution work email identifies an existing workspace.

drop index if exists public.users_phone_unique_idx;
create unique index users_phone_unique_idx
  on public.users (phone)
  where role <> 'school';

drop index if exists public.users_email_lower_unique_idx;
create unique index users_email_lower_unique_idx
  on public.users (lower(btrim(email)))
  where role <> 'school' and email is not null and btrim(email) <> '';

create or replace function public.create_school_self_serve_demo(
  p_school jsonb,
  p_principal jsonb,
  p_categories text[],
  p_tenant_slug text
) returns jsonb
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_school_id text := p_school->>'id';
  v_user_id uuid := (p_principal->>'id')::uuid;
  v_email text := lower(btrim(p_school->>'email'));
  v_phone text := regexp_replace(coalesce(p_principal->>'phone',''), '\D', '', 'g');
  v_now timestamptz := now();
  v_expires timestamptz := now() + interval '48 hours';
begin
  if not (p_school->>'institution_type' = any(array['school','college','university']))
     or coalesce(array_length(p_categories, 1), 0) = 0
     or exists (select 1 from unnest(p_categories) c where c not in ('Class 9–10','Class 11–12','After Graduate'))
     or coalesce(v_email, '') = '' or length(v_phone) <> 10 then
    raise exception using errcode = 'P0001', message = 'SCHOOL_DEMO_DETAILS_INVALID';
  end if;

  -- Serialize only registrations for the same institution work email.
  perform pg_advisory_xact_lock(hashtext(v_email));
  if exists (select 1 from public.schools where lower(btrim(email)) = v_email) then
    raise exception using errcode = 'P0001', message = 'SCHOOL_DEMO_ACCOUNT_EXISTS';
  end if;

  insert into public.schools (
    id,name,principal_name,phone,email,password,password_hash,password_salt,institution_type,
    enabled_categories,seat_limit,status,tenant_slug,plan_code,plan_amount,payment_status,
    subscription_started_at,subscription_ends_at,demo_only,demo_expires_at,created_at
  ) values (
    v_school_id,p_school->>'name',p_school->>'principal_name',v_phone,v_email,null,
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

create or replace function public.redeem_school_plan_comp_pass(
  p_code_hash text,
  p_school jsonb,
  p_principal jsonb,
  p_categories text[],
  p_tenant_slug text,
  p_plan_code text,
  p_plan_amount integer,
  p_seat_limit integer
) returns jsonb
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_pass public.school_plan_comp_passes%rowtype;
  v_school_id text := p_school->>'id';
  v_user_id uuid := (p_principal->>'id')::uuid;
  v_email text := lower(btrim(p_school->>'email'));
  v_phone text := regexp_replace(coalesce(p_principal->>'phone',''), '\D', '', 'g');
  v_now timestamptz := now();
  v_until timestamptz;
begin
  if p_plan_code not in ('students_100','students_300','students_500')
     or (p_plan_code = 'students_100' and (p_plan_amount <> 3999 or p_seat_limit <> 100))
     or (p_plan_code = 'students_300' and (p_plan_amount <> 7999 or p_seat_limit <> 300))
     or (p_plan_code = 'students_500' and (p_plan_amount <> 13999 or p_seat_limit <> 500)) then
    raise exception using errcode='P0001', message='SCHOOL_COMP_PLAN_INVALID';
  end if;
  if not (p_school->>'institution_type' = any(array['school','college','university']))
     or coalesce(array_length(p_categories,1),0)=0
     or exists (select 1 from unnest(p_categories) c where c not in ('Class 9–10','Class 11–12','After Graduate'))
     or coalesce(v_email, '') = '' or length(v_phone) <> 10 then
    raise exception using errcode='P0001', message='SCHOOL_COMP_DETAILS_INVALID';
  end if;

  perform pg_advisory_xact_lock(hashtext(v_email));
  select * into v_pass from public.school_plan_comp_passes where code_hash=p_code_hash for update;
  if not found or not v_pass.is_active or (v_pass.expires_at is not null and v_pass.expires_at <= v_now) then
    raise exception using errcode='P0001', message='SCHOOL_COMP_PASS_INVALID';
  end if;
  if not (p_plan_code = any(v_pass.eligible_plan_codes)) then
    raise exception using errcode='P0001', message='SCHOOL_COMP_PASS_PLAN';
  end if;
  if v_pass.redeemed_count >= v_pass.max_redemptions then
    raise exception using errcode='P0001', message='SCHOOL_COMP_PASS_USED';
  end if;
  if exists (select 1 from public.schools where lower(btrim(email))=v_email) then
    raise exception using errcode='P0001', message='SCHOOL_COMP_ACCOUNT_EXISTS';
  end if;

  v_until := v_now + interval '6 months';
  insert into public.schools (
    id,name,principal_name,phone,email,password,password_hash,password_salt,institution_type,
    enabled_categories,seat_limit,status,tenant_slug,plan_code,plan_amount,payment_status,
    subscription_started_at,subscription_ends_at,demo_only,demo_expires_at,created_at
  ) values (
    v_school_id,p_school->>'name',p_school->>'principal_name',v_phone,v_email,null,
    p_school->>'password_hash',p_school->>'password_salt',p_school->>'institution_type',p_categories,p_seat_limit,'active',
    p_tenant_slug,p_plan_code,p_plan_amount,'complimentary',v_now,v_until,false,null,v_now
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

  insert into public.school_plan_comp_redemptions(pass_id,school_id,plan_code,granted_amount,granted_until)
  values (v_pass.id,v_school_id,p_plan_code,p_plan_amount,v_until);
  update public.school_plan_comp_passes set redeemed_count=redeemed_count+1 where id=v_pass.id;
  return jsonb_build_object('school_id',v_school_id,'principal_user_id',v_user_id,'subscription_ends_at',v_until,'payment_status','complimentary');
end;
$$;
revoke all on function public.redeem_school_plan_comp_pass(text,jsonb,jsonb,text[],text,text,integer,integer) from public, anon, authenticated;
grant execute on function public.redeem_school_plan_comp_pass(text,jsonb,jsonb,text[],text,text,integer,integer) to service_role;

-- Legacy demo-pass endpoint: maintain the same email-only institution identity rule.
create or replace function public.redeem_school_demo_pass(
  p_code_hash text,
  p_school jsonb,
  p_principal jsonb,
  p_categories text[],
  p_tenant_slug text
) returns jsonb
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_pass public.school_demo_passes%rowtype;
  v_school_id text := p_school->>'id';
  v_user_id uuid := (p_principal->>'id')::uuid;
  v_email text := lower(btrim(p_school->>'email'));
  v_phone text := regexp_replace(coalesce(p_principal->>'phone',''), '\D', '', 'g');
  v_now timestamptz := now();
  v_expires timestamptz := now() + interval '48 hours';
begin
  if not (p_school->>'institution_type' = any(array['school','college','university']))
     or coalesce(array_length(p_categories,1),0)=0
     or exists (select 1 from unnest(p_categories) c where c not in ('Class 9–10','Class 11–12','After Graduate'))
     or coalesce(v_email, '') = '' or length(v_phone) <> 10 then
    raise exception using errcode='P0001', message='DEMO_CATEGORY_INVALID';
  end if;
  perform pg_advisory_xact_lock(hashtext(v_email));
  select * into v_pass from public.school_demo_passes where code_hash=p_code_hash for update;
  if not found or v_pass.redeemed_at is not null or v_pass.expires_at <= v_now then
    raise exception using errcode='P0001', message='DEMO_PASS_INVALID';
  end if;
  if exists (select 1 from public.schools where lower(btrim(email))=v_email) then
    raise exception using errcode='P0001', message='DEMO_ACCOUNT_EXISTS';
  end if;

  insert into public.schools (
    id,name,principal_name,phone,email,password,password_hash,password_salt,institution_type,
    enabled_categories,seat_limit,status,tenant_slug,plan_code,plan_amount,payment_status,
    subscription_started_at,subscription_ends_at,demo_only,demo_expires_at,created_at
  ) values (
    v_school_id,p_school->>'name',p_school->>'principal_name',v_phone,v_email,null,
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
  update public.school_demo_passes set redeemed_at=v_now, redeemed_school_id=v_school_id where id=v_pass.id;
  return jsonb_build_object('school_id',v_school_id,'principal_user_id',v_user_id,'demo_expires_at',v_expires);
end;
$$;
revoke all on function public.redeem_school_demo_pass(text,jsonb,jsonb,text[],text) from public, anon, authenticated;
grant execute on function public.redeem_school_demo_pass(text,jsonb,jsonb,text[],text) to service_role;

notify pgrst, 'reload schema';
