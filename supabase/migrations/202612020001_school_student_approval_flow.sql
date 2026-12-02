-- Reusable school registration link; teacher approval is the access gate.
alter table public.school_invites add column if not exists approval_required boolean not null default false;

create table if not exists public.school_student_enrollments (
  id uuid primary key default gen_random_uuid(),
  school_id text not null references public.schools(id) on delete cascade,
  student_user_id text not null unique references public.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','approved')),
  approved_by text references public.users(id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists school_student_enrollments_school_status_idx on public.school_student_enrollments(school_id,status,created_at desc);
alter table public.school_student_enrollments enable row level security;
revoke all on public.school_student_enrollments from public,anon,authenticated;
grant select,insert,update,delete on public.school_student_enrollments to service_role;

create table if not exists public.school_login_attempt_limits (
  key_hash text primary key,
  failures integer not null default 0,
  window_started_at timestamptz not null default now(),
  locked_until timestamptz
);
alter table public.school_login_attempt_limits enable row level security;
revoke all on public.school_login_attempt_limits from public,anon,authenticated;
grant select,insert,update,delete on public.school_login_attempt_limits to service_role;
create or replace function public.school_login_attempt(p_key_hash text,p_action text)
returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_row public.school_login_attempt_limits%rowtype; v_now timestamptz:=now();
begin
  if coalesce(length(p_key_hash),0)<>64 or p_action not in ('check','failure','success') then raise exception using errcode='P0001',message='LOGIN_RATE_LIMIT_INVALID'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_key_hash,0));
  if p_action='success' then delete from public.school_login_attempt_limits where key_hash=p_key_hash; return true; end if;
  select * into v_row from public.school_login_attempt_limits where key_hash=p_key_hash for update;
  if found and v_row.locked_until is not null and v_row.locked_until>v_now then return false; end if;
  if p_action='check' then return true; end if;
  if not found or v_row.window_started_at<=v_now-interval '15 minutes' then
    insert into public.school_login_attempt_limits(key_hash,failures,window_started_at,locked_until) values(p_key_hash,1,v_now,null)
    on conflict(key_hash) do update set failures=1,window_started_at=v_now,locked_until=null;
  else
    update public.school_login_attempt_limits set failures=failures+1,locked_until=case when failures+1>=5 then v_now+interval '15 minutes' else null end where key_hash=p_key_hash;
  end if;
  return true;
end $$;
revoke all on function public.school_login_attempt(text,text) from public,anon,authenticated;
grant execute on function public.school_login_attempt(text,text) to service_role;

create or replace function public.create_school_approval_invite(p_school_id text,p_created_by text,p_category text,p_token_hash text,p_token_encrypted text,p_max_uses integer,p_expires_at timestamptz)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare v_school public.schools%rowtype; v_used integer; v_reserved integer; v_invite_id uuid;
begin
  select * into v_school from public.schools where id=p_school_id for update;
  if not found or v_school.status<>'active' then raise exception using errcode='P0001',message='SCHOOL_INACTIVE'; end if;
  if p_category not in ('Class 9–10','Class 11–12','After Graduate') or not (p_category=any(coalesce(v_school.enabled_categories,array[]::text[]))) then raise exception using errcode='P0001',message='INVITE_CATEGORY_DISABLED'; end if;
  if p_max_uses<1 or p_max_uses>10000 then raise exception using errcode='P0001',message='INVITE_LIMIT_INVALID'; end if;
  select count(*) into v_used from public.users where school_id=p_school_id and role='student';
  select coalesce(sum(greatest(0,max_uses-used_count)),0) into v_reserved from public.school_invites where school_id=p_school_id and role='student' and revoked_at is null and expires_at>now();
  if v_school.seat_limit is not null and v_used+v_reserved+p_max_uses>v_school.seat_limit then raise exception using errcode='P0001',message='SCHOOL_SEATS_FULL'; end if;
  if v_school.demo_only and v_used+v_reserved+p_max_uses>3 then raise exception using errcode='P0001',message='DEMO_ROLE_SEATS_FULL'; end if;
  insert into public.school_invites(school_id,created_by,role,default_category,token_hash,token_encrypted,max_uses,expires_at,payment_method,approval_required)
  values(p_school_id,p_created_by,'student',p_category,p_token_hash,p_token_encrypted,p_max_uses,p_expires_at,'offline',true) returning id into v_invite_id;
  return v_invite_id;
end $$;
revoke all on function public.create_school_approval_invite(text,text,text,text,text,integer,timestamptz) from public,anon,authenticated;
grant execute on function public.create_school_approval_invite(text,text,text,text,text,integer,timestamptz) to service_role;

create or replace function public.register_school_pending_student(p_token_hash text,p_requested_slug text,p_user jsonb)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_invite public.school_invites%rowtype; v_school public.schools%rowtype; v_user public.users%rowtype; v_count integer; v_now timestamptz:=now();
begin
  select school_id into v_user.school_id from public.school_invites where token_hash=p_token_hash;
  if not found then raise exception using errcode='P0001',message='INVITE_INVALID'; end if;
  select * into v_school from public.schools where id=v_user.school_id for update;
  select * into v_invite from public.school_invites where token_hash=p_token_hash for update;
  if v_invite.id is null or v_invite.role <> 'student' or not v_invite.approval_required then raise exception using errcode='P0001',message='APPROVAL_INVITE_INVALID'; end if;
  if v_school.status <> 'active' or (v_school.demo_only and (v_school.demo_expires_at is null or v_school.demo_expires_at<=v_now)) then raise exception using errcode='P0001',message='SCHOOL_INACTIVE'; end if;
  if v_invite.revoked_at is not null or v_invite.expires_at<=v_now or v_invite.used_count>=v_invite.max_uses then raise exception using errcode='P0001',message='INVITE_EXPIRED_OR_FULL'; end if;
  if coalesce(p_requested_slug,'')<>'' and lower(p_requested_slug)<>lower(coalesce(v_school.tenant_slug,'')) then raise exception using errcode='P0001',message='INVITE_SCHOOL_MISMATCH'; end if;
  if not (v_invite.default_category=any(coalesce(v_school.enabled_categories,array[]::text[]))) then raise exception using errcode='P0001',message='INVITE_CATEGORY_DISABLED'; end if;
  v_user:=jsonb_populate_record(null::public.users,p_user);
  if v_user.id is null or coalesce(trim(v_user.name),'')='' or coalesce(v_user.phone,'') !~ '^[0-9]{10}$' or v_user.role<>'student' or v_user.school_id<>v_school.id or v_user.class_grade<>v_invite.default_category or v_user.data_use_consent is not true then raise exception using errcode='P0001',message='INVITE_ACCOUNT_DATA_INVALID'; end if;
  if exists(select 1 from public.users where phone=v_user.phone) then raise exception using errcode='P0001',message='PHONE_ALREADY_REGISTERED'; end if;
  select count(*) into v_count from public.users where school_id=v_school.id and role='student';
  if v_school.seat_limit is not null and v_count>=v_school.seat_limit then raise exception using errcode='P0001',message='SCHOOL_SEATS_FULL'; end if;
  if v_school.demo_only and v_count>=3 then raise exception using errcode='P0001',message='DEMO_ROLE_SEATS_FULL'; end if;
  insert into public.users(id,name,phone,whatsapp,class_grade,email,marketing_consent,partner_sharing_consent,data_use_consent,data_use_consent_at,data_use_consent_version,school_name,role,referral_code,referred_by_code,wallet_balance,referral_count,pending_referrals,pin,pin_hash,pin_salt,login_password_hash,login_password_salt,school_id,created_at,school_payment_method)
  values(v_user.id,v_user.name,v_user.phone,v_user.whatsapp,v_invite.default_category,null,false,false,true,v_now,'school-enrollment-v2',v_school.name,'student',null,null,0,0,0,null,null,null,v_user.login_password_hash,v_user.login_password_salt,v_school.id,v_now,'offline');
  insert into public.school_students(id,school_id,name,class_grade,phone,user_id) values(gen_random_uuid(),v_school.id,v_user.name,v_invite.default_category,v_user.phone,v_user.id);
  insert into public.school_student_enrollments(school_id,student_user_id) values(v_school.id,v_user.id);
  update public.school_invites set used_count=used_count+1 where id=v_invite.id;
  return jsonb_build_object('user_id',v_user.id,'role','student','school_id',v_school.id);
end $$;
revoke all on function public.register_school_pending_student(text,text,jsonb) from public,anon,authenticated;
grant execute on function public.register_school_pending_student(text,text,jsonb) to service_role;

create or replace function public.approve_school_student(p_school_id text,p_student_user_id text,p_staff_id text)
returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_school public.schools%rowtype; v_enrollment public.school_student_enrollments%rowtype; v_fee integer; v_mode text; v_expiry timestamptz;
begin
  if not exists(select 1 from public.users where id=p_staff_id and school_id=p_school_id and role in ('school','teacher')) then
    raise exception using errcode='P0001',message='STAFF_MISMATCH';
  end if;
  select * into v_school from public.schools where id=p_school_id for update;
  select * into v_enrollment from public.school_student_enrollments where school_id=p_school_id and student_user_id=p_student_user_id for update;
  if not found then raise exception using errcode='P0001',message='ENROLLMENT_NOT_FOUND'; end if;
  if v_enrollment.status='approved' then return true; end if;
  select student_access_mode,student_fee_paise into v_mode,v_fee from public.school_billing_settings where school_id=p_school_id;
  if v_mode='paid' and coalesce(v_fee,0)>0 and not exists(select 1 from public.school_student_access_payments where school_id=p_school_id and student_user_id=p_student_user_id and status='paid' and (expires_at is null or expires_at>now())) then
    v_expiry:=least(now()+interval '6 months',coalesce(v_school.subscription_ends_at+interval '7 days',now()+interval '6 months'));
    insert into public.school_student_access_payments(school_id,student_user_id,order_id,amount_paise,status,paid_at,expires_at,payment_source,payment_reference)
    values(p_school_id,p_student_user_id,'teacher-approved:'||p_student_user_id,v_fee,'paid',now(),v_expiry,'offline','teacher-approved');
  end if;
  update public.school_student_enrollments set status='approved',approved_by=p_staff_id,approved_at=now(),updated_at=now() where id=v_enrollment.id;
  return true;
end $$;
revoke all on function public.approve_school_student(text,text,text) from public,anon,authenticated;
grant execute on function public.approve_school_student(text,text,text) to service_role;
notify pgrst,'reload schema';
