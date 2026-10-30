-- Institution demo sandbox: one-time pass, 3-day access, and five staff/student seats.
-- Apply after 202610300001_school_partner_onboarding.sql and 202610300003_school_self_service.sql.

alter table public.schools
  add column if not exists demo_only boolean not null default false,
  add column if not exists demo_expires_at timestamptz;

-- Repair the roster columns expected by the current school members/dashboard APIs.
do $$
declare user_id_type text;
begin
  select format_type(a.atttypid, a.atttypmod) into user_id_type
  from pg_attribute a
  where a.attrelid = 'public.users'::regclass and a.attname = 'id' and not a.attisdropped;
  if user_id_type is null then raise exception 'public.users.id was not found'; end if;
  execute format('alter table public.school_students add column if not exists user_id %s', user_id_type);
  alter table public.school_students add column if not exists top_career text;
  alter table public.school_students add column if not exists mindset_score numeric;
  alter table public.school_students add column if not exists aptitude_score numeric;
  if not exists (select 1 from pg_constraint where conrelid = 'public.school_students'::regclass and conname = 'school_students_user_id_fkey') then
    execute format('alter table public.school_students add constraint school_students_user_id_fkey foreign key (user_id) references public.users(id) on delete set null');
  end if;
end $$;
create index if not exists school_students_user_id_idx on public.school_students(user_id);
create index if not exists users_school_role_idx on public.users(school_id, role);

create table if not exists public.school_demo_passes (
  id uuid primary key default gen_random_uuid(),
  code_hash text not null unique,
  created_by text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '30 days'),
  redeemed_at timestamptz,
  redeemed_school_id text references public.schools(id) on delete set null
);
create index if not exists school_demo_passes_created_idx on public.school_demo_passes(created_at desc);
alter table public.school_demo_passes enable row level security;
revoke all on public.school_demo_passes from anon, authenticated;

-- Pass redemption and principal creation happen in one transaction. Raw pass codes are never stored.
create or replace function public.redeem_school_demo_pass(
  p_code_hash text,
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
  v_pass public.school_demo_passes%rowtype;
  v_school_id text := p_school->>'id';
  v_user_id uuid := (p_principal->>'id')::uuid;
  v_now timestamptz := now();
begin
  select * into v_pass from public.school_demo_passes
  where code_hash = p_code_hash for update;
  if not found or v_pass.redeemed_at is not null or v_pass.expires_at <= v_now then
    raise exception using errcode = 'P0001', message = 'DEMO_PASS_INVALID';
  end if;
  if coalesce(array_length(p_categories, 1), 0) = 0
     or exists (select 1 from unnest(p_categories) c where c not in ('Class 9–10','Class 11–12','After Graduate')) then
    raise exception using errcode = 'P0001', message = 'DEMO_CATEGORY_INVALID';
  end if;
  if exists (select 1 from public.schools where lower(email) = lower(p_school->>'email'))
     or exists (select 1 from public.users where phone = p_principal->>'phone') then
    raise exception using errcode = 'P0001', message = 'DEMO_ACCOUNT_EXISTS';
  end if;

  insert into public.schools (
    id,name,principal_name,phone,email,password,password_hash,password_salt,institution_type,
    enabled_categories,seat_limit,status,tenant_slug,plan_code,plan_amount,payment_status,
    subscription_started_at,subscription_ends_at,demo_only,demo_expires_at,created_at
  ) values (
    v_school_id,p_school->>'name',p_school->>'principal_name',p_school->>'phone',lower(p_school->>'email'),null,
    p_school->>'password_hash',p_school->>'password_salt',p_school->>'institution_type',p_categories,5,'active',
    p_tenant_slug,'demo_3day',0,'legacy',v_now,v_now + interval '3 days',true,v_now + interval '3 days',v_now
  );

  insert into public.users (
    id,name,phone,whatsapp,class_grade,email,marketing_consent,partner_sharing_consent,
    data_use_consent,school_name,role,referral_code,referred_by_code,wallet_balance,
    referral_count,pending_referrals,pin,pin_hash,pin_salt,login_password_hash,
    login_password_salt,school_id,created_at
  ) values (
    v_user_id,p_principal->>'name',p_principal->>'phone',p_principal->>'phone','-',lower(p_school->>'email'),
    false,false,false,p_school->>'name','school','',null,0,0,0,null,null,null,
    p_principal->>'password_hash',p_principal->>'password_salt',v_school_id,v_now
  );

  update public.school_demo_passes set redeemed_at = v_now, redeemed_school_id = v_school_id where id = v_pass.id;
  return jsonb_build_object('school_id',v_school_id,'principal_user_id',v_user_id,'demo_expires_at',v_now + interval '3 days');
end;
$$;
revoke all on function public.redeem_school_demo_pass(text,jsonb,jsonb,text[],text) from public, anon, authenticated;
grant execute on function public.redeem_school_demo_pass(text,jsonb,jsonb,text[],text) to service_role;

create or replace function public.create_school_demo_invite(
  p_school_id text,
  p_created_by text,
  p_role text,
  p_category text,
  p_token_hash text,
  p_max_uses integer,
  p_expires_at timestamptz
) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_members integer; v_reserved integer; v_id uuid;
begin
  perform 1 from public.schools where id=p_school_id for update;
  if not found then raise exception using errcode='P0001', message='DEMO_SCHOOL_MISSING'; end if;
  if not exists (select 1 from public.schools where id=p_school_id and status='active' and demo_only=true and demo_expires_at>now()) then
    raise exception using errcode='P0001', message='DEMO_SCHOOL_EXPIRED';
  end if;
  if p_role not in ('teacher','student') or p_category not in ('Class 9–10','Class 11–12','After Graduate') or p_max_uses<1 then
    raise exception using errcode='P0001', message='DEMO_INVITE_INVALID';
  end if;
  if not exists (select 1 from public.schools where id=p_school_id and p_category=any(enabled_categories)) then
    raise exception using errcode='P0001', message='DEMO_CATEGORY_DISABLED';
  end if;
  select count(*) into v_members from public.users where school_id=p_school_id and role in ('teacher','student');
  select coalesce(sum(greatest(0,max_uses-used_count)),0) into v_reserved from public.school_invites
    where school_id=p_school_id and revoked_at is null and expires_at>now();
  if v_members + v_reserved + p_max_uses > 5 then raise exception using errcode='P0001', message='DEMO_SEATS_FULL'; end if;
  insert into public.school_invites(school_id,created_by,role,default_category,token_hash,max_uses,expires_at)
  values (p_school_id,p_created_by,p_role,p_category,p_token_hash,p_max_uses,p_expires_at) returning id into v_id;
  return v_id;
end $$;
revoke all on function public.create_school_demo_invite(text,text,text,text,text,integer,timestamptz) from public, anon, authenticated;
grant execute on function public.create_school_demo_invite(text,text,text,text,text,integer,timestamptz) to service_role;

-- Serialize invite allocation against the school row so concurrent requests cannot exceed demo seats.
create or replace function public.reserve_school_invite(p_invite_id uuid, p_expected_used integer)
returns boolean language plpgsql security definer set search_path = public, pg_temp as $$
declare v_school_id text; v_demo boolean; v_expires timestamptz; v_limit integer; v_members integer; v_reserved integer; v_invite public.school_invites%rowtype;
begin
  select * into v_invite from public.school_invites where id = p_invite_id;
  if not found then return false; end if;
  v_school_id := v_invite.school_id;
  perform 1 from public.schools where id = v_school_id for update;
  select demo_only,demo_expires_at,seat_limit into v_demo,v_expires,v_limit from public.schools where id=v_school_id and status='active';
  if not found or (v_demo and v_expires <= now()) then return false; end if;
  if v_invite.used_count <> p_expected_used or v_invite.revoked_at is not null or v_invite.expires_at <= now() or v_invite.used_count >= v_invite.max_uses then return false; end if;
  if v_demo then
    select count(*) into v_members from public.users where school_id=v_school_id and role in ('teacher','student');
    select coalesce(sum(greatest(0,max_uses-used_count)),0) into v_reserved from public.school_invites
      where school_id=v_school_id and revoked_at is null and expires_at>now();
    if v_members + v_reserved > 5 then return false; end if;
  end if;
  update public.school_invites set used_count=used_count+1 where id=p_invite_id and used_count=p_expected_used;
  return found;
end $$;
revoke all on function public.reserve_school_invite(uuid,integer) from public, anon, authenticated;
grant execute on function public.reserve_school_invite(uuid,integer) to service_role;
