-- Route school-wide student registrations to the teacher assigned to their
-- category/section and keep an auditable teacher fee-remittance ledger.

alter table public.school_invites
  add column if not exists school_wide boolean not null default false,
  add column if not exists assigned_sections text[] not null default '{}';

alter table public.school_student_enrollments
  add column if not exists class_section text,
  add column if not exists assigned_teacher_id text references public.users(id) on delete set null;

create table if not exists public.school_teacher_assignments (
  id uuid primary key default gen_random_uuid(),
  school_id text not null references public.schools(id) on delete cascade,
  teacher_user_id text not null references public.users(id) on delete cascade,
  category text not null check (category in ('Class 9–10','Class 11–12','After Graduate')),
  class_sections text[] not null default '{}',
  created_at timestamptz not null default now(),
  unique (school_id, teacher_user_id, category)
);
create index if not exists school_teacher_assignments_route_idx
  on public.school_teacher_assignments(school_id, category);
alter table public.school_teacher_assignments enable row level security;
revoke all on public.school_teacher_assignments from public, anon, authenticated;
grant select, insert, update, delete on public.school_teacher_assignments to service_role;

-- Existing schools with exactly one teacher in a category inherit that full
-- category assignment. Ambiguous categories remain in the principal queue.
insert into public.school_teacher_assignments(school_id,teacher_user_id,category,class_sections)
select u.school_id,u.id,u.class_grade,'{}'::text[]
from public.users u
join public.schools s on s.id=u.school_id and u.class_grade=any(coalesce(s.enabled_categories,array[]::text[]))
where u.role='teacher' and u.class_grade in ('Class 9–10','Class 11–12','After Graduate')
  and (select count(*) from public.users peers where peers.school_id=u.school_id and peers.role='teacher' and peers.class_grade=u.class_grade)=1
on conflict (school_id,teacher_user_id,category) do nothing;

update public.school_student_enrollments e
set assigned_teacher_id=a.teacher_user_id
from public.users student
join public.school_teacher_assignments a on a.school_id=student.school_id and a.category=student.class_grade and cardinality(a.class_sections)=0
where student.id=e.student_user_id and student.role='student' and e.status='pending'
  and e.assigned_teacher_id is null
  and (select count(*) from public.school_teacher_assignments matched where matched.school_id=student.school_id and matched.category=student.class_grade)=1;

create table if not exists public.school_teacher_fee_settlements (
  id uuid primary key default gen_random_uuid(),
  school_id text not null references public.schools(id) on delete cascade,
  teacher_user_id text not null references public.users(id) on delete restrict,
  principal_user_id text not null references public.users(id) on delete restrict,
  amount_paise integer not null check (amount_paise > 0),
  paid_at timestamptz not null default now()
);
create index if not exists school_teacher_fee_settlements_history_idx
  on public.school_teacher_fee_settlements(school_id, teacher_user_id, paid_at desc);
alter table public.school_teacher_fee_settlements enable row level security;
revoke all on public.school_teacher_fee_settlements from public, anon, authenticated;
grant select, insert, update, delete on public.school_teacher_fee_settlements to service_role;

create table if not exists public.school_teacher_fee_entries (
  id uuid primary key default gen_random_uuid(),
  school_id text not null references public.schools(id) on delete cascade,
  teacher_user_id text not null references public.users(id) on delete restrict,
  student_user_id text not null references public.users(id) on delete restrict,
  amount_paise integer not null check (amount_paise > 0),
  recorded_at timestamptz not null default now(),
  settlement_id uuid references public.school_teacher_fee_settlements(id) on delete restrict,
  unique (school_id, student_user_id)
);
create index if not exists school_teacher_fee_entries_due_idx
  on public.school_teacher_fee_entries(school_id, teacher_user_id, settlement_id);
alter table public.school_teacher_fee_entries enable row level security;
revoke all on public.school_teacher_fee_entries from public, anon, authenticated;
grant select, insert, update, delete on public.school_teacher_fee_entries to service_role;

-- Preserve old approved offline fees in the new remittance history.
insert into public.school_teacher_fee_entries(school_id, teacher_user_id, student_user_id, amount_paise, recorded_at)
select p.school_id, e.approved_by, p.student_user_id, p.amount_paise, coalesce(e.approved_at, p.paid_at, p.created_at)
from public.school_student_access_payments p
join public.school_student_enrollments e on e.school_id=p.school_id and e.student_user_id=p.student_user_id
join public.users t on t.id=e.approved_by and t.role='teacher' and t.school_id=p.school_id
where p.status='paid' and p.payment_source='offline' and p.order_id like 'teacher-approved:%'
on conflict (school_id, student_user_id) do nothing;

create or replace function public.create_school_wide_approval_invite(
  p_school_id text, p_created_by text, p_token_hash text, p_token_encrypted text,
  p_max_uses integer, p_expires_at timestamptz
) returns uuid
language plpgsql security definer set search_path=public,pg_temp as $$
declare v_school public.schools%rowtype; v_used integer; v_reserved integer; v_category text; v_id uuid;
begin
  select * into v_school from public.schools where id=p_school_id for update;
  if not found or v_school.status<>'active' then raise exception using errcode='P0001',message='SCHOOL_INACTIVE'; end if;
  if p_max_uses<1 or p_max_uses>10000 then raise exception using errcode='P0001',message='INVITE_LIMIT_INVALID'; end if;
  select c.category into v_category from unnest(coalesce(v_school.enabled_categories,array[]::text[])) as c(category)
    where c.category in ('Class 9–10','Class 11–12','After Graduate') order by array_position(v_school.enabled_categories,c.category) limit 1;
  if v_category is null then raise exception using errcode='P0001',message='INVITE_CATEGORY_DISABLED'; end if;
  select count(*) into v_used from public.users where school_id=p_school_id and role='student';
  select coalesce(sum(greatest(0,max_uses-used_count)),0) into v_reserved from public.school_invites where school_id=p_school_id and role='student' and revoked_at is null and expires_at>now();
  if v_school.demo_only and v_used+v_reserved+p_max_uses>3 then raise exception using errcode='P0001',message='DEMO_ROLE_SEATS_FULL'; end if;
  if not v_school.demo_only and (v_school.seat_limit is null or v_used+v_reserved+p_max_uses>v_school.seat_limit) then raise exception using errcode='P0001',message='SCHOOL_SEATS_FULL'; end if;
  insert into public.school_invites(school_id,created_by,role,default_category,token_hash,token_encrypted,max_uses,expires_at,payment_method,approval_required,school_wide)
  values(p_school_id,p_created_by,'student',v_category,p_token_hash,p_token_encrypted,p_max_uses,p_expires_at,'offline',true,true) returning id into v_id;
  return v_id;
end $$;
revoke all on function public.create_school_wide_approval_invite(text,text,text,text,integer,timestamptz) from public,anon,authenticated;
grant execute on function public.create_school_wide_approval_invite(text,text,text,text,integer,timestamptz) to service_role;

create or replace function public.register_school_pending_student(
  p_token_hash text, p_requested_slug text, p_user jsonb, p_category text, p_class_section text
) returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare
  v_invite public.school_invites%rowtype; v_school public.schools%rowtype; v_user public.users%rowtype;
  v_count integer; v_match_count integer; v_teacher_id text; v_section text:=nullif(left(trim(coalesce(p_class_section,'')),40),''); v_now timestamptz:=now();
begin
  select school_id into v_user.school_id from public.school_invites where token_hash=p_token_hash;
  if not found then raise exception using errcode='P0001',message='INVITE_INVALID'; end if;
  select * into v_school from public.schools where id=v_user.school_id for update;
  select * into v_invite from public.school_invites where token_hash=p_token_hash for update;
  if v_invite.id is null or v_invite.role<>'student' or not v_invite.approval_required then raise exception using errcode='P0001',message='APPROVAL_INVITE_INVALID'; end if;
  if v_school.status<>'active' or (v_school.demo_only and (v_school.demo_expires_at is null or v_school.demo_expires_at<=v_now)) then raise exception using errcode='P0001',message='SCHOOL_INACTIVE'; end if;
  if v_invite.revoked_at is not null or v_invite.expires_at<=v_now or v_invite.used_count>=v_invite.max_uses then raise exception using errcode='P0001',message='INVITE_EXPIRED_OR_FULL'; end if;
  if coalesce(p_requested_slug,'')<>'' and lower(p_requested_slug)<>lower(coalesce(v_school.tenant_slug,'')) then raise exception using errcode='P0001',message='INVITE_SCHOOL_MISMATCH'; end if;
  if p_category not in ('Class 9–10','Class 11–12','After Graduate') or not (p_category=any(coalesce(v_school.enabled_categories,array[]::text[]))) or (not v_invite.school_wide and p_category<>v_invite.default_category) then raise exception using errcode='P0001',message='INVITE_CATEGORY_DISABLED'; end if;
  v_user:=jsonb_populate_record(null::public.users,p_user);
  if v_user.id is null or coalesce(trim(v_user.name),'')='' or coalesce(v_user.phone,'') !~ '^[0-9]{10}$' or v_user.role<>'student' or v_user.school_id<>v_school.id or v_user.class_grade<>p_category or v_user.data_use_consent is not true then raise exception using errcode='P0001',message='INVITE_ACCOUNT_DATA_INVALID'; end if;
  if v_section is null then raise exception using errcode='P0001',message='CLASS_SECTION_REQUIRED'; end if;
  if exists(select 1 from public.users where phone=v_user.phone) then raise exception using errcode='P0001',message='PHONE_ALREADY_REGISTERED'; end if;
  select count(*) into v_count from public.users where school_id=v_school.id and role='student';
  if (v_school.seat_limit is not null and v_count>=v_school.seat_limit) or (v_school.demo_only and v_count>=3) then raise exception using errcode='P0001',message='SCHOOL_SEATS_FULL'; end if;
  select count(*),min(a.teacher_user_id) into v_match_count,v_teacher_id
  from public.school_teacher_assignments a
  where a.school_id=v_school.id and a.category=p_category
    and (cardinality(a.class_sections)=0 or exists(select 1 from unnest(a.class_sections) s where lower(s)=lower(v_section)));
  if v_match_count<>1 then v_teacher_id:=null; end if;
  insert into public.users(id,name,phone,whatsapp,class_grade,email,marketing_consent,partner_sharing_consent,data_use_consent,data_use_consent_at,data_use_consent_version,school_name,role,referral_code,referred_by_code,wallet_balance,referral_count,pending_referrals,pin,pin_hash,pin_salt,login_password_hash,login_password_salt,school_id,created_at,school_payment_method)
  values(v_user.id,v_user.name,v_user.phone,v_user.whatsapp,p_category,null,false,false,true,v_now,'school-enrollment-v2',v_school.name,'student',null,null,0,0,0,null,null,null,v_user.login_password_hash,v_user.login_password_salt,v_school.id,v_now,'offline');
  insert into public.school_students(id,school_id,name,class_grade,phone,user_id) values(gen_random_uuid(),v_school.id,v_user.name,p_category,v_user.phone,v_user.id);
  insert into public.school_student_enrollments(school_id,student_user_id,class_section,assigned_teacher_id) values(v_school.id,v_user.id,v_section,v_teacher_id);
  update public.school_invites set used_count=used_count+1 where id=v_invite.id;
  return jsonb_build_object('user_id',v_user.id,'role','student','school_id',v_school.id,'assigned_teacher_id',v_teacher_id);
end $$;
revoke all on function public.register_school_pending_student(text,text,jsonb,text,text) from public,anon,authenticated;
grant execute on function public.register_school_pending_student(text,text,jsonb,text,text) to service_role;

create or replace function public.register_school_invite_member(p_token_hash text,p_requested_slug text,p_user jsonb,p_activation_code_hash text)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_invite public.school_invites%rowtype; v_school public.schools%rowtype; v_user public.users%rowtype; v_code public.school_invite_activation_codes%rowtype; v_members integer; v_reserved integer; v_now timestamptz:=now(); v_expiry timestamptz;
begin
  if coalesce(length(p_token_hash),0)<>64 then raise exception using errcode='P0001',message='INVITE_INVALID'; end if;
  select school_id into v_user.school_id from public.school_invites where token_hash=p_token_hash;
  if not found then raise exception using errcode='P0001',message='INVITE_INVALID'; end if;
  select * into v_school from public.schools where id=v_user.school_id for update;
  if not found then raise exception using errcode='P0001',message='SCHOOL_INACTIVE'; end if;
  select * into v_invite from public.school_invites where token_hash=p_token_hash for update;
  if not found or v_school.status<>'active' or (v_school.demo_only and (v_school.demo_expires_at is null or v_school.demo_expires_at<=v_now)) or (not v_school.demo_only and v_school.payment_status in ('paid','pending') and v_school.subscription_ends_at is not null and v_school.subscription_ends_at<=v_now) then raise exception using errcode='P0001',message='SCHOOL_INACTIVE'; end if;
  if v_invite.revoked_at is not null or v_invite.expires_at<=v_now or v_invite.used_count>=v_invite.max_uses then raise exception using errcode='P0001',message='INVITE_EXPIRED_OR_FULL'; end if;
  if coalesce(p_requested_slug,'')<>'' and lower(p_requested_slug)<>lower(coalesce(v_school.tenant_slug,'')) then raise exception using errcode='P0001',message='INVITE_SCHOOL_MISMATCH'; end if;
  if v_invite.role not in ('teacher','student') or v_invite.default_category not in ('Class 9–10','Class 11–12','After Graduate') or not (v_invite.default_category=any(coalesce(v_school.enabled_categories,array[]::text[]))) then raise exception using errcode='P0001',message='INVITE_CATEGORY_DISABLED'; end if;
  v_user:=jsonb_populate_record(null::public.users,p_user);
  if v_user.id is null or coalesce(trim(v_user.name),'')='' or coalesce(v_user.phone,'') !~ '^[0-9]{10}$' or v_user.role is distinct from v_invite.role or v_user.school_id is distinct from v_school.id or v_user.class_grade is distinct from v_invite.default_category or coalesce(v_user.login_password_hash,'')='' or coalesce(v_user.login_password_salt,'')='' or (v_invite.role='student' and coalesce(v_user.data_use_consent,false) is not true) or (v_invite.role='student' and v_user.school_payment_method is distinct from v_invite.payment_method) then raise exception using errcode='P0001',message='INVITE_ACCOUNT_DATA_INVALID'; end if;
  if v_invite.role='teacher' and p_activation_code_hash is not null then raise exception using errcode='P0001',message='INVITE_ACCOUNT_DATA_INVALID'; end if;
  if v_invite.role='student' and v_invite.payment_method='offline' then
    if coalesce(length(p_activation_code_hash),0)<>64 then raise exception using errcode='P0001',message='OFFLINE_CODE_REQUIRED'; end if;
    select * into v_code from public.school_invite_activation_codes where code_hash=p_activation_code_hash and invite_id=v_invite.id and school_id=v_school.id for update;
    if not found or v_code.redeemed_at is not null or v_code.expires_at<=v_now then raise exception using errcode='P0001',message='OFFLINE_CODE_INVALID'; end if;
  elsif p_activation_code_hash is not null then raise exception using errcode='P0001',message='OFFLINE_CODE_NOT_ALLOWED'; end if;
  if exists(select 1 from public.users where phone=v_user.phone and role<>'school') then raise exception using errcode='P0001',message='PHONE_ALREADY_REGISTERED'; end if;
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
  if v_invite.role='teacher' then
    insert into public.school_teacher_assignments(school_id,teacher_user_id,category,class_sections) values(v_school.id,v_user.id,v_invite.default_category,coalesce(v_invite.assigned_sections,'{}'));
  elsif v_invite.role='student' then
    insert into public.school_students(id,school_id,name,class_grade,phone,user_id) values(gen_random_uuid(),v_school.id,v_user.name,v_invite.default_category,v_user.phone,v_user.id);
    if v_invite.payment_method='offline' then
      v_expiry:=least(v_now+interval '6 months',coalesce(v_school.subscription_ends_at+interval '7 days',v_now+interval '6 months'));
      insert into public.school_student_access_payments(school_id,student_user_id,order_id,amount_paise,status,paid_at,expires_at,payment_source,payment_reference) values(v_school.id,v_user.id,'offline-invite:'||v_code.id::text,v_code.amount_paise,'paid',v_now,v_expiry,'offline','invite:'||v_invite.id::text);
      update public.school_invite_activation_codes set redeemed_at=v_now,student_user_id=v_user.id where id=v_code.id;
    end if;
  end if;
  update public.school_invites set used_count=used_count+1 where id=v_invite.id;
  return jsonb_build_object('user_id',v_user.id,'role',v_invite.role,'school_id',v_school.id);
end $$;
revoke all on function public.register_school_invite_member(text,text,jsonb,text) from public,anon,authenticated;
grant execute on function public.register_school_invite_member(text,text,jsonb,text) to service_role;

create or replace function public.approve_school_student(p_school_id text,p_student_user_id text,p_staff_id text)
returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare v_school public.schools%rowtype; v_enrollment public.school_student_enrollments%rowtype; v_fee integer; v_mode text; v_expiry timestamptz; v_staff_role text;
begin
  select role into v_staff_role from public.users where id=p_staff_id and school_id=p_school_id and role in ('school','teacher');
  if not found then raise exception using errcode='P0001',message='STAFF_MISMATCH'; end if;
  select * into v_school from public.schools where id=p_school_id for update;
  select * into v_enrollment from public.school_student_enrollments where school_id=p_school_id and student_user_id=p_student_user_id for update;
  if not found then raise exception using errcode='P0001',message='ENROLLMENT_NOT_FOUND'; end if;
  if v_staff_role='teacher' and v_enrollment.assigned_teacher_id is distinct from p_staff_id then raise exception using errcode='P0001',message='TEACHER_ASSIGNMENT_MISMATCH'; end if;
  if v_enrollment.status='approved' then return true; end if;
  select student_access_mode,student_fee_paise into v_mode,v_fee from public.school_billing_settings where school_id=p_school_id;
  if v_mode='paid' and coalesce(v_fee,0)>0 and not exists(select 1 from public.school_student_access_payments where school_id=p_school_id and student_user_id=p_student_user_id and status='paid' and (expires_at is null or expires_at>now())) then
    v_expiry:=least(now()+interval '6 months',coalesce(v_school.subscription_ends_at+interval '7 days',now()+interval '6 months'));
    insert into public.school_student_access_payments(school_id,student_user_id,order_id,amount_paise,status,paid_at,expires_at,payment_source,payment_reference) values(p_school_id,p_student_user_id,'teacher-approved:'||p_student_user_id,v_fee,'paid',now(),v_expiry,'offline','teacher-approved');
    if v_staff_role='teacher' then insert into public.school_teacher_fee_entries(school_id,teacher_user_id,student_user_id,amount_paise) values(p_school_id,p_staff_id,p_student_user_id,v_fee) on conflict(school_id,student_user_id) do nothing; end if;
  end if;
  update public.school_student_enrollments set status='approved',approved_by=p_staff_id,approved_at=now(),updated_at=now() where id=v_enrollment.id;
  return true;
end $$;
revoke all on function public.approve_school_student(text,text,text) from public,anon,authenticated;
grant execute on function public.approve_school_student(text,text,text) to service_role;

create or replace function public.settle_school_teacher_fees(p_school_id text,p_teacher_user_id text,p_principal_user_id text)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_school public.schools%rowtype; v_amount integer; v_id uuid; v_paid_at timestamptz;
begin
  if not exists(select 1 from public.users where id=p_principal_user_id and school_id=p_school_id and role='school') then raise exception using errcode='P0001',message='PRINCIPAL_MISMATCH'; end if;
  if not exists(select 1 from public.users where id=p_teacher_user_id and school_id=p_school_id and role='teacher') then raise exception using errcode='P0001',message='TEACHER_MISMATCH'; end if;
  select * into v_school from public.schools where id=p_school_id for update;
  perform id from public.school_teacher_fee_entries where school_id=p_school_id and teacher_user_id=p_teacher_user_id and settlement_id is null order by recorded_at for update;
  select coalesce(sum(amount_paise),0)::integer into v_amount from public.school_teacher_fee_entries where school_id=p_school_id and teacher_user_id=p_teacher_user_id and settlement_id is null;
  if v_amount<=0 then raise exception using errcode='P0001',message='NO_UNSETTLED_FEES'; end if;
  insert into public.school_teacher_fee_settlements(school_id,teacher_user_id,principal_user_id,amount_paise) values(p_school_id,p_teacher_user_id,p_principal_user_id,v_amount) returning id,paid_at into v_id,v_paid_at;
  update public.school_teacher_fee_entries set settlement_id=v_id where school_id=p_school_id and teacher_user_id=p_teacher_user_id and settlement_id is null;
  return jsonb_build_object('id',v_id,'amount_paise',v_amount,'paid_at',v_paid_at);
end $$;
revoke all on function public.settle_school_teacher_fees(text,text,text) from public,anon,authenticated;
grant execute on function public.settle_school_teacher_fees(text,text,text) to service_role;

notify pgrst,'reload schema';
