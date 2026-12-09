-- A persistent, school-scoped registration URL for both students and teachers.
-- Legacy role-specific school_invites remain valid for backward compatibility.
create table if not exists public.school_master_links (
  id uuid primary key default gen_random_uuid(),
  school_id text not null references public.schools(id) on delete cascade,
  access_mode text not null check (access_mode in ('demo','paid')),
  created_by text references public.users(id) on delete set null,
  token_hash text not null unique,
  token_encrypted text not null,
  expires_at timestamptz not null default now() + interval '10 years',
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists school_master_links_school_mode_idx on public.school_master_links(school_id,access_mode) where revoked_at is null;
alter table public.school_master_links enable row level security;
revoke all on public.school_master_links from public, anon, authenticated;
grant select, insert, update, delete on public.school_master_links to service_role;

create or replace function public.create_school_master_link(p_school_id text,p_created_by text,p_token_hash text,p_token_encrypted text)
returns uuid language plpgsql security definer set search_path=public,pg_temp as $$
declare v_id uuid; v_mode text; v_demo boolean;
begin
  select demo_only into v_demo from public.schools where id=p_school_id and status='active' for update;
  if not found then raise exception using errcode='P0001',message='SCHOOL_INACTIVE'; end if;
  v_mode:=case when v_demo then 'demo' else 'paid' end;
  update public.school_master_links set revoked_at=now() where school_id=p_school_id and access_mode=v_mode and revoked_at is null and expires_at<=now();
  select id into v_id from public.school_master_links where school_id=p_school_id and access_mode=v_mode and revoked_at is null and expires_at>now() for update;
  if found then return v_id; end if;
  insert into public.school_master_links(school_id,access_mode,created_by,token_hash,token_encrypted)
  values(p_school_id,v_mode,p_created_by,p_token_hash,p_token_encrypted) returning id into v_id;
  return v_id;
end $$;
revoke all on function public.create_school_master_link(text,text,text,text) from public,anon,authenticated;
grant execute on function public.create_school_master_link(text,text,text,text) to service_role;

create or replace function public.register_school_master_link_member(
  p_token_hash text,p_requested_slug text,p_user jsonb,p_role text,p_category text,p_class_section text
) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare
  v_link public.school_master_links%rowtype; v_school public.schools%rowtype; v_user public.users%rowtype;
  v_section text:=nullif(left(trim(coalesce(p_class_section,'')),40),''); v_now timestamptz:=now();
  v_members integer; v_teacher_count integer; v_student_count integer; v_teacher_reserved integer; v_student_reserved integer; v_match_count integer; v_teacher_id text;
begin
  if coalesce(length(p_token_hash),0)<>64 or p_role not in ('teacher','student') then raise exception using errcode='P0001',message='MASTER_LINK_INVALID'; end if;
  select * into v_link from public.school_master_links where token_hash=p_token_hash for update;
  if not found or v_link.revoked_at is not null or v_link.expires_at<=v_now then raise exception using errcode='P0001',message='MASTER_LINK_EXPIRED'; end if;
  select * into v_school from public.schools where id=v_link.school_id for update;
  if not found or v_school.status<>'active' or (v_school.demo_only and (v_school.demo_expires_at is null or v_school.demo_expires_at<=v_now)) or (not v_school.demo_only and v_school.payment_status in ('paid','pending','complimentary') and v_school.subscription_ends_at is not null and v_school.subscription_ends_at+interval '7 days'<=v_now) then raise exception using errcode='P0001',message='SCHOOL_INACTIVE'; end if;
  if v_link.access_mode is distinct from (case when v_school.demo_only then 'demo' else 'paid' end) then raise exception using errcode='P0001',message='MASTER_LINK_MODE_MISMATCH'; end if;
  if coalesce(p_requested_slug,'')<>'' and lower(p_requested_slug)<>lower(coalesce(v_school.tenant_slug,'')) then raise exception using errcode='P0001',message='INVITE_SCHOOL_MISMATCH'; end if;
  if p_category not in ('Class 9–10','Class 11–12','After Graduate') or not (p_category=any(coalesce(v_school.enabled_categories,array[]::text[]))) then raise exception using errcode='P0001',message='INVITE_CATEGORY_DISABLED'; end if;
  v_user:=jsonb_populate_record(null::public.users,p_user);
  if v_user.id is null or coalesce(trim(v_user.name),'')='' or coalesce(v_user.phone,'') !~ '^[0-9]{10}$' or v_user.role is distinct from p_role or v_user.school_id is distinct from v_school.id or v_user.class_grade is distinct from p_category or coalesce(v_user.login_password_hash,'')='' or coalesce(v_user.login_password_salt,'')='' or (p_role='student' and v_user.data_use_consent is not true) then raise exception using errcode='P0001',message='INVITE_ACCOUNT_DATA_INVALID'; end if;
  if exists(select 1 from public.users where phone=v_user.phone) then raise exception using errcode='P0001',message='PHONE_ALREADY_REGISTERED'; end if;
  select count(*) into v_teacher_count from public.users where school_id=v_school.id and role='teacher';
  select count(*) into v_student_count from public.users where school_id=v_school.id and role='student';
  select coalesce(sum(greatest(0,max_uses-used_count)),0) into v_teacher_reserved from public.school_invites where school_id=v_school.id and role='teacher' and revoked_at is null and expires_at>v_now;
  select coalesce(sum(greatest(0,max_uses-used_count)),0) into v_student_reserved from public.school_invites where school_id=v_school.id and role='student' and revoked_at is null and expires_at>v_now;
  if v_school.demo_only and ((p_role='teacher' and v_teacher_count+v_teacher_reserved>=2) or (p_role='student' and v_student_count+v_student_reserved>=3)) then raise exception using errcode='P0001',message='DEMO_ROLE_SEATS_FULL'; end if;
  if p_role='student' then
    if v_section is null then raise exception using errcode='P0001',message='CLASS_SECTION_REQUIRED'; end if;
    if v_school.seat_limit is null or v_student_count+v_student_reserved>=v_school.seat_limit then raise exception using errcode='P0001',message='SCHOOL_SEATS_FULL'; end if;
    select count(*),min(a.teacher_user_id) into v_match_count,v_teacher_id from public.school_teacher_assignments a
      where a.school_id=v_school.id and a.category=p_category
      and (cardinality(a.class_sections)=0 or exists(select 1 from unnest(a.class_sections) s where lower(trim(s))=lower(v_section)));
    if v_match_count<>1 then raise exception using errcode='P0001',message='CLASS_TEACHER_UNAVAILABLE'; end if;
  else
    if v_section is null then raise exception using errcode='P0001',message='CLASS_SECTION_REQUIRED'; end if;
    if exists(select 1 from public.school_teacher_assignments a where a.school_id=v_school.id and a.category=p_category and (cardinality(a.class_sections)=0 or exists(select 1 from unnest(a.class_sections) s where lower(trim(s))=lower(v_section)))) then raise exception using errcode='P0001',message='CLASS_SECTION_ALREADY_ASSIGNED'; end if;
  end if;
  insert into public.users(id,name,phone,whatsapp,class_grade,email,marketing_consent,partner_sharing_consent,data_use_consent,data_use_consent_at,data_use_consent_version,school_name,role,referral_code,referred_by_code,wallet_balance,referral_count,pending_referrals,pin,pin_hash,pin_salt,login_password_hash,login_password_salt,school_id,created_at,school_payment_method)
  values(v_user.id,v_user.name,v_user.phone,v_user.whatsapp,p_category,v_user.email,false,false,p_role='student',case when p_role='student' then v_now else null end,case when p_role='student' then 'school-enrollment-master-v1' else null end,v_school.name,p_role,null,null,0,0,0,null,null,null,v_user.login_password_hash,v_user.login_password_salt,v_school.id,v_now,case when p_role='student' then 'offline' else 'free' end);
  if p_role='teacher' then
    insert into public.school_teacher_assignments(school_id,teacher_user_id,category,class_sections) values(v_school.id,v_user.id,p_category,array[v_section]);
    update public.school_student_enrollments e set assigned_teacher_id=v_user.id
      from public.users student where e.school_id=v_school.id and e.student_user_id=student.id and student.role='student' and student.class_grade=p_category and e.class_section is not null and lower(trim(e.class_section))=lower(v_section) and e.status='pending' and e.assigned_teacher_id is null;
  else
    insert into public.school_students(id,school_id,name,class_grade,phone,user_id) values(gen_random_uuid(),v_school.id,v_user.name,p_category,v_user.phone,v_user.id);
    insert into public.school_student_enrollments(school_id,student_user_id,class_section,assigned_teacher_id) values(v_school.id,v_user.id,v_section,v_teacher_id);
  end if;
  return jsonb_build_object('user_id',v_user.id,'role',p_role,'school_id',v_school.id);
end $$;
revoke all on function public.register_school_master_link_member(text,text,jsonb,text,text,text) from public,anon,authenticated;
grant execute on function public.register_school_master_link_member(text,text,jsonb,text,text,text) to service_role;
notify pgrst,'reload schema';
