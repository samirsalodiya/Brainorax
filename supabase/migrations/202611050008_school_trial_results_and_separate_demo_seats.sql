-- Give school trials three teacher and three student seats independently,
-- and persist one private, unscored 20-question response summary per student.

update public.schools set seat_limit = 3 where demo_only = true and seat_limit is distinct from 3;

create table if not exists public.school_trial_previews (
  id uuid primary key default gen_random_uuid(),
  school_id text not null references public.schools(id) on delete cascade,
  -- Brainorax stores application user IDs as text, even when values look like UUIDs.
  student_user_id text not null references public.users(id) on delete cascade,
  answers smallint[] not null check (cardinality(answers) = 20),
  completed_at timestamptz not null default now(),
  unique (school_id, student_user_id)
);

create index if not exists school_trial_previews_school_completed_idx
  on public.school_trial_previews (school_id, completed_at desc);

alter table public.school_trial_previews enable row level security;
revoke all on public.school_trial_previews from anon, authenticated;
grant all on public.school_trial_previews to service_role;

create or replace function public.create_school_demo_invite(
  p_school_id text,
  p_created_by text,
  p_role text,
  p_category text,
  p_token_hash text,
  p_token_encrypted text,
  p_max_uses integer,
  p_expires_at timestamptz
) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_members integer; v_reserved integer; v_id uuid;
begin
  perform 1 from public.schools where id = p_school_id for update;
  if not found then raise exception using errcode='P0001', message='DEMO_SCHOOL_MISSING'; end if;
  if not exists (select 1 from public.schools where id=p_school_id and status='active' and demo_only=true and demo_expires_at>now()) then
    raise exception using errcode='P0001', message='DEMO_SCHOOL_EXPIRED';
  end if;
  if p_role not in ('teacher','student') or p_category not in ('Class 9–10','Class 11–12','After Graduate') or p_max_uses<1 or p_max_uses>3 then
    raise exception using errcode='P0001', message='DEMO_INVITE_INVALID';
  end if;
  if not exists (select 1 from public.schools where id=p_school_id and p_category=any(enabled_categories)) then
    raise exception using errcode='P0001', message='DEMO_CATEGORY_DISABLED';
  end if;
  select count(*) into v_members from public.users where school_id=p_school_id and role=p_role;
  select coalesce(sum(greatest(0,max_uses-used_count)),0) into v_reserved from public.school_invites
    where school_id=p_school_id and role=p_role and revoked_at is null and expires_at>now();
  if v_members + v_reserved + p_max_uses > 3 then raise exception using errcode='P0001', message='DEMO_ROLE_SEATS_FULL'; end if;
  insert into public.school_invites(school_id,created_by,role,default_category,token_hash,token_encrypted,max_uses,expires_at)
  values (p_school_id,p_created_by,p_role,p_category,p_token_hash,p_token_encrypted,p_max_uses,p_expires_at) returning id into v_id;
  return v_id;
end $$;
revoke all on function public.create_school_demo_invite(text,text,text,text,text,text,integer,timestamptz) from public, anon, authenticated;
grant execute on function public.create_school_demo_invite(text,text,text,text,text,text,integer,timestamptz) to service_role;

create or replace function public.reserve_school_invite(p_invite_id uuid, p_expected_used integer)
returns boolean language plpgsql security definer set search_path = public, pg_temp as $$
declare v_school_id text; v_role text; v_demo boolean; v_expires timestamptz; v_limit integer; v_members integer; v_reserved integer; v_invite public.school_invites%rowtype;
begin
  select school_id into v_school_id from public.school_invites where id=p_invite_id;
  if not found then return false; end if;
  perform 1 from public.schools where id=v_school_id for update;
  select * into v_invite from public.school_invites where id=p_invite_id for update;
  if not found then return false; end if;
  select demo_only,demo_expires_at,seat_limit into v_demo,v_expires,v_limit from public.schools where id=v_school_id and status='active';
  if not found or (v_demo and (v_expires is null or v_expires<=now())) then return false; end if;
  if v_invite.used_count<>p_expected_used or v_invite.revoked_at is not null or v_invite.expires_at<=now() or v_invite.used_count>=v_invite.max_uses then return false; end if;
  v_role := v_invite.role;
  if v_demo then
    select count(*) into v_members from public.users where school_id=v_school_id and role=v_role;
    select coalesce(sum(greatest(0,max_uses-used_count)),0) into v_reserved from public.school_invites
      where school_id=v_school_id and role=v_role and revoked_at is null and expires_at>now();
    if v_members+v_reserved>3 then return false; end if;
  elsif v_role='student' then
    select count(*) into v_members from public.users where school_id=v_school_id and role='student';
    select coalesce(sum(greatest(0,max_uses-used_count)),0) into v_reserved from public.school_invites
      where school_id=v_school_id and role='student' and revoked_at is null and expires_at>now();
    if v_limit is null or v_members+v_reserved>v_limit then return false; end if;
  end if;
  update public.school_invites set used_count=used_count+1 where id=p_invite_id and used_count=p_expected_used;
  return found;
end $$;
revoke all on function public.reserve_school_invite(uuid,integer) from public, anon, authenticated;
grant execute on function public.reserve_school_invite(uuid,integer) to service_role;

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
  if exists (select 1 from public.users where phone = v_user.phone) then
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
