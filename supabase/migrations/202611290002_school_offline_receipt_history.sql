-- Keep offline account receipts numbered per school and allow principals to
-- download them again without storing the permanent login code in plaintext.
alter table public.school_student_offline_access_codes
  add column if not exists receipt_serial bigint,
  add column if not exists login_code_encrypted text;

with numbered as (
  select id, row_number() over (partition by school_id order by created_at, id) as serial
  from public.school_student_offline_access_codes
)
update public.school_student_offline_access_codes as receipt
set receipt_serial = numbered.serial
from numbered
where receipt.id = numbered.id and receipt.receipt_serial is null;

create unique index if not exists school_offline_receipt_serial_unique
  on public.school_student_offline_access_codes(school_id, receipt_serial)
  where receipt_serial is not null;

drop function if exists public.create_school_offline_student(text,text,jsonb,text,text,text);
create function public.create_school_offline_student(
  p_school_id text,p_created_by text,p_user jsonb,p_code_hash text,p_code_encrypted text,
  p_payment_method text,p_payment_reference text
) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_school public.schools%rowtype; v_user public.users%rowtype;
  v_settings public.school_billing_settings%rowtype; v_now timestamptz:=now();
  v_expiry timestamptz; v_receipt_id uuid; v_members integer; v_receipt_serial bigint;
begin
  -- This school row lock serializes receipt numbering for simultaneous enrollments.
  select * into v_school from public.schools where id=p_school_id for update;
  if not found or v_school.status<>'active' or v_school.demo_only
    or v_school.payment_status not in ('paid','complimentary')
    or (v_school.subscription_ends_at is not null and v_school.subscription_ends_at<=v_now) then
    raise exception using errcode='P0001',message='SCHOOL_PLAN_INACTIVE';
  end if;
  if not exists(select 1 from public.users where id=p_created_by and school_id=p_school_id and role='school') then
    raise exception using errcode='P0001',message='PRINCIPAL_REQUIRED';
  end if;
  select * into v_settings from public.school_billing_settings where school_id=p_school_id;
  if not found or v_settings.student_access_mode<>'paid' or v_settings.student_payment_method<>'offline' or v_settings.student_fee_paise<1 then
    raise exception using errcode='P0001',message='OFFLINE_BILLING_NOT_CONFIGURED';
  end if;
  v_user:=jsonb_populate_record(null::public.users,p_user);
  if v_user.id is null or coalesce(trim(v_user.name),'')='' or coalesce(v_user.phone,'') !~ '^[0-9]{10}$'
    or v_user.role is distinct from 'student' or v_user.school_id is distinct from p_school_id
    or v_user.class_grade is null or not(v_user.class_grade=any(coalesce(v_school.enabled_categories,array[]::text[])))
    or coalesce(v_user.login_password_hash,'')='' or coalesce(v_user.login_password_salt,'')=''
    or coalesce(length(p_code_hash),0)<>64 or coalesce(length(p_code_encrypted),0)<20
    or p_payment_method not in ('cash','bank_transfer','upi','cheque','other')
    or coalesce(length(trim(p_payment_reference)),0)<3 then
    raise exception using errcode='P0001',message='STUDENT_DATA_INVALID';
  end if;
  if exists(select 1 from public.users where phone=v_user.phone) then raise exception using errcode='P0001',message='PHONE_ALREADY_REGISTERED'; end if;
  select count(*) into v_members from public.school_students where school_id=p_school_id;
  if v_school.seat_limit is null or v_members>=v_school.seat_limit then raise exception using errcode='P0001',message='SCHOOL_SEATS_FULL'; end if;
  select coalesce(max(receipt_serial),0)+1 into v_receipt_serial
    from public.school_student_offline_access_codes where school_id=p_school_id;
  insert into public.users(id,name,phone,whatsapp,class_grade,email,marketing_consent,partner_sharing_consent,data_use_consent,data_use_consent_at,data_use_consent_version,school_name,role,referral_code,referred_by_code,wallet_balance,referral_count,pending_referrals,pin,pin_hash,pin_salt,login_password_hash,login_password_salt,school_id,school_payment_method,created_at)
  values(v_user.id,v_user.name,v_user.phone,v_user.phone,v_user.class_grade,null,false,false,true,v_now,'school-enrollment-v1',v_school.name,'student',null,null,0,0,0,null,null,null,v_user.login_password_hash,v_user.login_password_salt,p_school_id,'offline',v_now);
  insert into public.school_students(id,school_id,name,class_grade,phone,user_id) values(gen_random_uuid(),p_school_id,v_user.name,v_user.class_grade,v_user.phone,v_user.id);
  v_expiry:=least(v_now+interval '6 months',coalesce(v_school.subscription_ends_at,v_now+interval '6 months'));
  insert into public.school_student_access_payments(school_id,student_user_id,order_id,amount_paise,status,paid_at,expires_at,payment_source,payment_reference)
  values(p_school_id,v_user.id,'offline:'||gen_random_uuid()::text,v_settings.student_fee_paise,'paid',v_now,v_expiry,'offline',trim(p_payment_reference));
  insert into public.school_student_offline_access_codes(school_id,student_user_id,code_hash,login_code_encrypted,receipt_serial,amount_paise,payment_method,payment_reference,created_by,code_expires_at,redeemed_at,entitlement_expires_at)
  values(p_school_id,v_user.id,p_code_hash,p_code_encrypted,v_receipt_serial,v_settings.student_fee_paise,p_payment_method,trim(p_payment_reference),p_created_by,v_expiry,v_now,v_expiry)
  returning id into v_receipt_id;
  return jsonb_build_object('user_id',v_user.id,'receipt_id',v_receipt_id,'receipt_serial',v_receipt_serial,'expires_at',v_expiry,'amount_paise',v_settings.student_fee_paise,'created_at',v_now);
end $$;
revoke all on function public.create_school_offline_student(text,text,jsonb,text,text,text,text) from public,anon,authenticated;
grant execute on function public.create_school_offline_student(text,text,jsonb,text,text,text,text) to service_role;
notify pgrst,'reload schema';
