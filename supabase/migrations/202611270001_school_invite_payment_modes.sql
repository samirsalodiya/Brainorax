-- Tie student payment to the invitation and require offline receipt codes at signup.
alter table public.school_invites
  add column if not exists payment_method text not null default 'free'
  check (payment_method in ('free','razorpay','offline'));

alter table public.users
  add column if not exists school_payment_method text
  check (school_payment_method in ('free','razorpay','offline'));

create table if not exists public.school_invite_activation_codes (
  id uuid primary key default gen_random_uuid(),
  invite_id uuid not null references public.school_invites(id) on delete cascade,
  school_id text not null references public.schools(id) on delete cascade,
  code_hash text not null unique,
  amount_paise integer not null check (amount_paise > 0),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  redeemed_at timestamptz,
  student_user_id text references public.users(id) on delete set null
);
create index if not exists school_invite_activation_codes_invite_idx
  on public.school_invite_activation_codes(invite_id, redeemed_at);
alter table public.school_invite_activation_codes enable row level security;
revoke all on public.school_invite_activation_codes from public, anon, authenticated;
grant select, insert, update, delete on public.school_invite_activation_codes to service_role;

drop function if exists public.register_school_invite_member(text,text,jsonb);
create function public.register_school_invite_member(
  p_token_hash text,
  p_requested_slug text,
  p_user jsonb,
  p_activation_code_hash text
) returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare
  v_invite public.school_invites%rowtype;
  v_school public.schools%rowtype;
  v_user public.users%rowtype;
  v_code public.school_invite_activation_codes%rowtype;
  v_members integer;
  v_reserved integer;
  v_now timestamptz := now();
  v_expiry timestamptz;
begin
  if coalesce(length(p_token_hash),0) <> 64 then raise exception using errcode='P0001',message='INVITE_INVALID'; end if;
  select school_id into v_user.school_id from public.school_invites where token_hash=p_token_hash;
  if not found then raise exception using errcode='P0001',message='INVITE_INVALID'; end if;
  select * into v_school from public.schools where id=v_user.school_id for update;
  if not found then raise exception using errcode='P0001',message='SCHOOL_INACTIVE'; end if;
  select * into v_invite from public.school_invites where token_hash=p_token_hash for update;
  if not found or v_school.status <> 'active'
     or (v_school.demo_only and (v_school.demo_expires_at is null or v_school.demo_expires_at <= v_now))
     or (not v_school.demo_only and v_school.payment_status in ('paid','pending') and v_school.subscription_ends_at is not null and v_school.subscription_ends_at <= v_now) then
    raise exception using errcode='P0001',message='SCHOOL_INACTIVE';
  end if;
  if v_invite.revoked_at is not null or v_invite.expires_at <= v_now or v_invite.used_count >= v_invite.max_uses then raise exception using errcode='P0001',message='INVITE_EXPIRED_OR_FULL'; end if;
  if coalesce(p_requested_slug,'') <> '' and lower(p_requested_slug) <> lower(coalesce(v_school.tenant_slug,'')) then raise exception using errcode='P0001',message='INVITE_SCHOOL_MISMATCH'; end if;
  if v_invite.role not in ('teacher','student') or v_invite.default_category not in ('Class 9–10','Class 11–12','After Graduate') or not (v_invite.default_category = any(coalesce(v_school.enabled_categories,array[]::text[]))) then raise exception using errcode='P0001',message='INVITE_CATEGORY_DISABLED'; end if;
  v_user := jsonb_populate_record(null::public.users,p_user);
  if v_user.id is null or coalesce(trim(v_user.name),'') = '' or coalesce(v_user.phone,'') !~ '^[0-9]{10}$'
     or v_user.role is distinct from v_invite.role or v_user.school_id is distinct from v_school.id
     or v_user.class_grade is distinct from v_invite.default_category
     or coalesce(v_user.login_password_hash,'') = '' or coalesce(v_user.login_password_salt,'') = ''
     or (v_invite.role='student' and coalesce(v_user.data_use_consent,false) is not true)
     or (v_invite.role='student' and v_user.school_payment_method is distinct from v_invite.payment_method) then
    raise exception using errcode='P0001',message='INVITE_ACCOUNT_DATA_INVALID';
  end if;
  if v_invite.role='teacher' and p_activation_code_hash is not null then raise exception using errcode='P0001',message='INVITE_ACCOUNT_DATA_INVALID'; end if;
  if v_invite.role='student' and v_invite.payment_method='offline' then
    if coalesce(length(p_activation_code_hash),0) <> 64 then raise exception using errcode='P0001',message='OFFLINE_CODE_REQUIRED'; end if;
    select * into v_code from public.school_invite_activation_codes where code_hash=p_activation_code_hash and invite_id=v_invite.id and school_id=v_school.id for update;
    if not found or v_code.redeemed_at is not null or v_code.expires_at <= v_now then raise exception using errcode='P0001',message='OFFLINE_CODE_INVALID'; end if;
  elsif p_activation_code_hash is not null then
    raise exception using errcode='P0001',message='OFFLINE_CODE_NOT_ALLOWED';
  end if;
  if exists(select 1 from public.users where phone=v_user.phone and role <> 'school') then raise exception using errcode='P0001',message='PHONE_ALREADY_REGISTERED'; end if;
  if v_school.demo_only then
    select count(*) into v_members from public.users where school_id=v_school.id and role=v_invite.role;
    select coalesce(sum(greatest(0,max_uses-used_count)),0) into v_reserved from public.school_invites where school_id=v_school.id and role=v_invite.role and revoked_at is null and expires_at>v_now;
    if v_members+v_reserved>3 then raise exception using errcode='P0001',message='DEMO_ROLE_SEATS_FULL'; end if;
  elsif v_invite.role='student' then
    select count(*) into v_members from public.users where school_id=v_school.id and role='student';
    select coalesce(sum(greatest(0,max_uses-used_count)),0) into v_reserved from public.school_invites where school_id=v_school.id and role='student' and revoked_at is null and expires_at>v_now;
    if v_school.seat_limit is null or v_school.seat_limit<1 or v_members+v_reserved>v_school.seat_limit then raise exception using errcode='P0001',message='SCHOOL_SEATS_FULL'; end if;
  end if;
  insert into public.users(id,name,phone,whatsapp,class_grade,email,marketing_consent,partner_sharing_consent,data_use_consent,data_use_consent_at,data_use_consent_version,school_name,role,referral_code,referred_by_code,wallet_balance,referral_count,pending_referrals,pin,pin_hash,pin_salt,login_password_hash,login_password_salt,school_id,created_at,school_payment_method)
  values(v_user.id,v_user.name,v_user.phone,v_user.whatsapp,v_user.class_grade,v_user.email,coalesce(v_user.marketing_consent,false),coalesce(v_user.partner_sharing_consent,false),coalesce(v_user.data_use_consent,false),v_user.data_use_consent_at,v_user.data_use_consent_version,v_school.name,v_invite.role,null,null,coalesce(v_user.wallet_balance,0),coalesce(v_user.referral_count,0),coalesce(v_user.pending_referrals,0),null,null,null,v_user.login_password_hash,v_user.login_password_salt,v_school.id,v_now,v_user.school_payment_method);
  if v_invite.role='student' then
    insert into public.school_students(id,school_id,name,class_grade,phone,user_id) values(gen_random_uuid(),v_school.id,v_user.name,v_invite.default_category,v_user.phone,v_user.id);
    if v_invite.payment_method='offline' then
      v_expiry := least(v_now+interval '6 months',coalesce(v_school.subscription_ends_at+interval '7 days',v_now+interval '6 months'));
      insert into public.school_student_access_payments(school_id,student_user_id,order_id,amount_paise,status,paid_at,expires_at,payment_source,payment_reference)
      values(v_school.id,v_user.id,'offline-invite:'||v_code.id::text,v_code.amount_paise,'paid',v_now,v_expiry,'offline','invite:'||v_invite.id::text);
      update public.school_invite_activation_codes set redeemed_at=v_now,student_user_id=v_user.id where id=v_code.id;
    end if;
  end if;
  update public.school_invites set used_count=used_count+1 where id=v_invite.id;
  return jsonb_build_object('user_id',v_user.id,'role',v_invite.role,'school_id',v_school.id);
end;
$$;
revoke all on function public.register_school_invite_member(text,text,jsonb,text) from public,anon,authenticated;
grant execute on function public.register_school_invite_member(text,text,jsonb,text) to service_role;
notify pgrst,'reload schema';
