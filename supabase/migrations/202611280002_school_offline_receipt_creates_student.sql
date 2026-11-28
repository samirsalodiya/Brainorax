-- Offline school receipts create the student account directly. The SCH- code
-- is saved as the account password hash and the payment is recorded atomically.
create or replace function public.create_school_offline_student_from_receipt(
  p_school_id text,
  p_invite_id uuid,
  p_code_id uuid,
  p_code_hash text,
  p_code_encrypted text,
  p_receipt_student_name text,
  p_receipt_payment_method text,
  p_receipt_payment_reference text,
  p_user jsonb
) returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare
  v_school public.schools%rowtype;
  v_invite public.school_invites%rowtype;
  v_code public.school_invite_activation_codes%rowtype;
  v_user public.users%rowtype;
  v_member_count integer;
  v_reserved integer;
  v_now timestamptz := now();
  v_expiry timestamptz;
begin
  select * into v_school from public.schools where id=p_school_id for update;
  if not found or v_school.status <> 'active' or v_school.demo_only
     or v_school.payment_status not in ('paid','complimentary')
     or (v_school.subscription_ends_at is not null and v_school.subscription_ends_at + interval '7 days' <= v_now) then
    raise exception using errcode='P0001',message='SCHOOL_PLAN_INACTIVE';
  end if;
  select * into v_invite from public.school_invites where id=p_invite_id and school_id=p_school_id for update;
  if not found or v_invite.role <> 'student' or v_invite.payment_method <> 'offline'
     or v_invite.revoked_at is not null or v_invite.expires_at <= v_now
     or v_invite.used_count >= v_invite.max_uses
     or not (v_invite.default_category = any(coalesce(v_school.enabled_categories,array[]::text[]))) then
    raise exception using errcode='P0001',message='INVITE_FULL_OR_INVALID';
  end if;
  select * into v_code from public.school_invite_activation_codes
    where id=p_code_id and invite_id=p_invite_id and school_id=p_school_id
      and receipt_issued_at is null and redeemed_at is null and expires_at>v_now
    for update;
  if not found then raise exception using errcode='P0001',message='RECEIPT_CODE_UNAVAILABLE'; end if;

  v_user := jsonb_populate_record(null::public.users,p_user);
  if v_user.id is null or coalesce(trim(v_user.name),'') = ''
     or coalesce(v_user.phone,'') !~ '^[0-9]{10}$'
     or v_user.name is distinct from trim(p_receipt_student_name)
     or v_user.class_grade is distinct from v_invite.default_category
     or coalesce(v_user.login_password_hash,'') !~ '^[a-f0-9]{64}$'
     or coalesce(v_user.login_password_salt,'') !~ '^[a-f0-9]{32}$'
     or coalesce(length(p_code_hash),0) <> 64 or coalesce(length(p_code_encrypted),0) < 16
     or p_receipt_payment_method not in ('cash','bank_transfer','upi','cheque','other')
     or coalesce(length(trim(p_receipt_payment_reference)),0) < 3 then
    raise exception using errcode='P0001',message='STUDENT_ACCOUNT_DATA_INVALID';
  end if;
  if exists(select 1 from public.users where phone=v_user.phone) then
    raise exception using errcode='P0001',message='PHONE_ALREADY_REGISTERED';
  end if;

  select count(*) into v_member_count from public.school_students where school_id=p_school_id;
  select coalesce(sum(greatest(0,max_uses-used_count)),0) into v_reserved
    from public.school_invites where school_id=p_school_id and role='student'
      and revoked_at is null and expires_at>v_now;
  if v_school.seat_limit is null or v_school.seat_limit < 1 or v_member_count + v_reserved > v_school.seat_limit then
    raise exception using errcode='P0001',message='SCHOOL_SEATS_FULL';
  end if;

  update public.school_invite_activation_codes set
    code_hash=p_code_hash, code_encrypted=p_code_encrypted,
    receipt_issued_at=v_now, receipt_student_name=v_user.name,
    receipt_payment_method=p_receipt_payment_method,
    receipt_payment_reference=trim(p_receipt_payment_reference),
    redeemed_at=v_now, student_user_id=v_user.id
    where id=v_code.id;

  insert into public.users(
    id,name,phone,whatsapp,class_grade,email,marketing_consent,partner_sharing_consent,
    data_use_consent,data_use_consent_at,data_use_consent_version,school_name,role,
    referral_code,referred_by_code,wallet_balance,referral_count,pending_referrals,
    pin,pin_hash,pin_salt,login_password_hash,login_password_salt,school_id,created_at,school_payment_method
  ) values(
    v_user.id,v_user.name,v_user.phone,v_user.phone,v_invite.default_category,null,false,false,
    true,v_now,'school-enrollment-v1',v_school.name,'student',null,null,0,0,0,
    null,null,null,v_user.login_password_hash,v_user.login_password_salt,p_school_id,v_now,'offline'
  );
  insert into public.school_students(id,school_id,name,class_grade,phone,user_id)
    values(gen_random_uuid(),p_school_id,v_user.name,v_invite.default_category,v_user.phone,v_user.id);

  v_expiry := least(v_now+interval '6 months',coalesce(v_school.subscription_ends_at+interval '7 days',v_now+interval '6 months'));
  insert into public.school_student_access_payments(school_id,student_user_id,order_id,amount_paise,status,paid_at,expires_at,payment_source,payment_reference)
    values(p_school_id,v_user.id,'offline-invite:'||v_code.id::text,v_code.amount_paise,'paid',v_now,v_expiry,'offline',trim(p_receipt_payment_reference));
  update public.school_invites set used_count=used_count+1 where id=v_invite.id;
  return jsonb_build_object('student_id',v_user.id,'receipt_id',v_code.id,'confirmed_at',v_now);
end;
$$;
revoke all on function public.create_school_offline_student_from_receipt(text,uuid,uuid,text,text,text,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.create_school_offline_student_from_receipt(text,uuid,uuid,text,text,text,text,text,jsonb) to service_role;

notify pgrst,'reload schema';
