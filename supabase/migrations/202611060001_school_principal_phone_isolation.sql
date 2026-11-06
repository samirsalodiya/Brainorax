-- Scope phone uniqueness to non-school users. Institution principal identities
-- are keyed by institution work email, and can share a contact phone with learners
-- or another institution without merging their workspaces.
drop index if exists public.users_phone_unique_idx;
create unique index users_phone_unique_idx
  on public.users (phone)
  where role <> 'school';

-- Work-email ownership is also independent for school principals. School emails
-- remain unique in public.schools and are used for principal sign-in.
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
  if exists (select 1 from public.schools where lower(email) = v_email) then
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
  v_email text := lower(trim(p_school->>'email'));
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
     or v_email = '' or length(v_phone) <> 10 then
    raise exception using errcode='P0001', message='SCHOOL_COMP_DETAILS_INVALID';
  end if;

  perform pg_advisory_xact_lock(hashtext(v_email));
  perform pg_advisory_xact_lock(hashtext(v_phone));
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
  if exists (select 1 from public.schools where lower(email)=v_email) then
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

create or replace function public.register_school_invite_member(
  p_token_hash text,
  p_requested_slug text,
  p_user jsonb
) returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_invite public.school_invites%rowtype;
  v_school public.schools%rowtype;
  v_user public.users%rowtype;
  v_members integer;
  v_reserved integer;
  v_now timestamptz := now();
begin
  if coalesce(length(p_token_hash), 0) <> 64 then
    raise exception using errcode = 'P0001', message = 'INVITE_INVALID';
  end if;

  select school_id into v_user.school_id from public.school_invites where token_hash = p_token_hash;
  if not found then raise exception using errcode = 'P0001', message = 'INVITE_INVALID'; end if;

  select * into v_school from public.schools where id = v_user.school_id for update;
  if not found then raise exception using errcode = 'P0001', message = 'SCHOOL_INACTIVE'; end if;
  select * into v_invite from public.school_invites where token_hash = p_token_hash for update;

  if not found or v_school.status <> 'active'
     or (v_school.demo_only and (v_school.demo_expires_at is null or v_school.demo_expires_at <= v_now))
     or (not v_school.demo_only and v_school.payment_status in ('paid', 'pending')
         and v_school.subscription_ends_at is not null and v_school.subscription_ends_at <= v_now) then
    raise exception using errcode = 'P0001', message = 'SCHOOL_INACTIVE';
  end if;
  if v_invite.revoked_at is not null or v_invite.expires_at <= v_now or v_invite.used_count >= v_invite.max_uses then
    raise exception using errcode = 'P0001', message = 'INVITE_EXPIRED_OR_FULL';
  end if;
  if coalesce(p_requested_slug, '') <> '' and lower(p_requested_slug) <> lower(coalesce(v_school.tenant_slug, '')) then
    raise exception using errcode = 'P0001', message = 'INVITE_SCHOOL_MISMATCH';
  end if;
  if v_invite.role not in ('teacher', 'student')
     or v_invite.default_category not in ('Class 9–10', 'Class 11–12', 'After Graduate')
     or not (v_invite.default_category = any(coalesce(v_school.enabled_categories, array[]::text[]))) then
    raise exception using errcode = 'P0001', message = 'INVITE_CATEGORY_DISABLED';
  end if;

  v_user := jsonb_populate_record(null::public.users, p_user);
  if v_user.id is null or coalesce(trim(v_user.name), '') = ''
     or coalesce(v_user.phone, '') !~ '^[0-9]{10}$'
     or v_user.role is distinct from v_invite.role
     or v_user.school_id is distinct from v_school.id
     or v_user.class_grade is distinct from v_invite.default_category
     or coalesce(v_user.login_password_hash, '') = ''
     or coalesce(v_user.login_password_salt, '') = ''
     or (v_invite.role = 'student' and coalesce(v_user.data_use_consent, false) is not true) then
    raise exception using errcode = 'P0001', message = 'INVITE_ACCOUNT_DATA_INVALID';
  end if;
  if exists (select 1 from public.users where phone = v_user.phone and role <> 'school') then
    raise exception using errcode = 'P0001', message = 'PHONE_ALREADY_REGISTERED';
  end if;

  if v_school.demo_only then
    select count(*) into v_members from public.users where school_id = v_school.id and role = v_invite.role;
    select coalesce(sum(greatest(0, max_uses - used_count)), 0) into v_reserved
      from public.school_invites where school_id = v_school.id and role = v_invite.role and revoked_at is null and expires_at > v_now;
    if v_members + v_reserved > 3 then
      raise exception using errcode = 'P0001', message = 'DEMO_ROLE_SEATS_FULL';
    end if;
  elsif v_invite.role = 'student' then
    select count(*) into v_members from public.users where school_id = v_school.id and role = 'student';
    select coalesce(sum(greatest(0, max_uses - used_count)), 0) into v_reserved
      from public.school_invites where school_id = v_school.id and role = 'student' and revoked_at is null and expires_at > v_now;
    if v_school.seat_limit is null or v_school.seat_limit < 1 or v_members + v_reserved > v_school.seat_limit then
      raise exception using errcode = 'P0001', message = 'SCHOOL_SEATS_FULL';
    end if;
  end if;

  insert into public.users (
    id, name, phone, whatsapp, class_grade, email, marketing_consent,
    partner_sharing_consent, data_use_consent, data_use_consent_at,
    data_use_consent_version, school_name, role, referral_code,
    referred_by_code, wallet_balance, referral_count, pending_referrals,
    pin, pin_hash, pin_salt, login_password_hash, login_password_salt,
    school_id, created_at
  ) values (
    v_user.id, v_user.name, v_user.phone, v_user.whatsapp, v_user.class_grade,
    v_user.email, coalesce(v_user.marketing_consent, false),
    coalesce(v_user.partner_sharing_consent, false), coalesce(v_user.data_use_consent, false),
    v_user.data_use_consent_at, v_user.data_use_consent_version, v_school.name,
    v_invite.role, null, null, coalesce(v_user.wallet_balance, 0),
    coalesce(v_user.referral_count, 0), coalesce(v_user.pending_referrals, 0),
    null, null, null, v_user.login_password_hash, v_user.login_password_salt,
    v_school.id, v_now
  );

  if v_invite.role = 'student' then
    insert into public.school_students (id, school_id, name, class_grade, phone, user_id)
    values (gen_random_uuid(), v_school.id, v_user.name, v_invite.default_category, v_user.phone, v_user.id);
  end if;

  update public.school_invites set used_count = used_count + 1 where id = v_invite.id;
  return jsonb_build_object('user_id', v_user.id, 'role', v_invite.role, 'school_id', v_school.id);
end;
$$;

revoke all on function public.register_school_invite_member(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.register_school_invite_member(text, text, jsonb) to service_role;

notify pgrst, 'reload schema';


