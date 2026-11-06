-- Full-product 48-hour school trial and school-controlled offline student access.
-- Trial workspaces include one principal (the school account), two teachers,
-- and three students. Existing students can complete only one assessment.

update public.schools set seat_limit = 3 where demo_only = true and seat_limit is distinct from 3;

alter table public.school_billing_settings
  add column if not exists student_payment_method text not null default 'razorpay'
  check (student_payment_method in ('razorpay','offline','both'));

alter table public.school_student_access_payments
  add column if not exists expires_at timestamptz,
  add column if not exists payment_source text not null default 'razorpay',
  add column if not exists payment_reference text;

create table if not exists public.school_student_offline_access_codes (
  id uuid primary key default gen_random_uuid(),
  school_id text not null references public.schools(id) on delete cascade,
  student_user_id text not null references public.users(id) on delete cascade,
  code_hash text not null unique,
  amount_paise integer not null check (amount_paise > 0),
  payment_method text not null check (payment_method in ('cash','bank_transfer','upi','cheque','other')),
  payment_reference text not null,
  created_by text not null references public.users(id),
  created_at timestamptz not null default now(),
  code_expires_at timestamptz not null default (now() + interval '7 days'),
  redeemed_at timestamptz,
  entitlement_expires_at timestamptz
);
create index if not exists school_offline_codes_student_idx
  on public.school_student_offline_access_codes(school_id,student_user_id,created_at desc);
create unique index if not exists school_offline_code_receipt_once
  on public.school_student_offline_access_codes(school_id,student_user_id,payment_reference);
alter table public.school_student_offline_access_codes enable row level security;
revoke all on public.school_student_offline_access_codes from public,anon,authenticated;
grant select,insert,update,delete on public.school_student_offline_access_codes to service_role;

create or replace function public.redeem_school_student_offline_code(
  p_school_id text, p_student_user_id text, p_code_hash text
) returns timestamptz
language plpgsql security definer set search_path=public,pg_temp as $$
declare v_code public.school_student_offline_access_codes%rowtype;
        v_school public.schools%rowtype; v_expiry timestamptz;
begin
  select * into v_school from public.schools where id=p_school_id for update;
  if not found or v_school.status <> 'active' or v_school.demo_only
     or v_school.payment_status not in ('paid','complimentary')
     or (v_school.subscription_ends_at is not null and v_school.subscription_ends_at <= now()) then
    raise exception using errcode='P0001',message='SCHOOL_PLAN_INACTIVE';
  end if;
  if not exists(select 1 from public.users where id=p_student_user_id and school_id=p_school_id and role='student') then
    raise exception using errcode='P0001',message='STUDENT_MISMATCH';
  end if;
  if exists(select 1 from public.school_student_access_payments where school_id=p_school_id and student_user_id=p_student_user_id and status='paid' and (expires_at is null or expires_at>now())) then
    raise exception using errcode='P0001',message='STUDENT_ACCESS_ALREADY_ACTIVE';
  end if;
  select * into v_code from public.school_student_offline_access_codes
    where code_hash=p_code_hash and school_id=p_school_id and student_user_id=p_student_user_id for update;
  if not found or v_code.redeemed_at is not null or v_code.code_expires_at <= now() then
    raise exception using errcode='P0001',message='CODE_INVALID_OR_USED';
  end if;
  v_expiry := least(now() + interval '6 months',coalesce(v_school.subscription_ends_at,now() + interval '6 months'));
  insert into public.school_student_access_payments(school_id,student_user_id,order_id,amount_paise,status,paid_at,expires_at,payment_source,payment_reference)
  values(p_school_id,p_student_user_id,'offline:'||v_code.id::text,v_code.amount_paise,'paid',now(),v_expiry,'offline',v_code.payment_reference)
  on conflict (order_id) do update set status='paid',paid_at=excluded.paid_at,expires_at=excluded.expires_at;
  update public.school_student_offline_access_codes set redeemed_at=now(),entitlement_expires_at=v_expiry where id=v_code.id;
  return v_expiry;
end $$;
revoke all on function public.redeem_school_student_offline_code(text,text,text) from public,anon,authenticated;
grant execute on function public.redeem_school_student_offline_code(text,text,text) to service_role;

-- Enforce role caps at the DB boundary as well as in invitation UI/API.
create or replace function public.enforce_school_trial_member_cap()
returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
declare v_school_id text; v_role text; v_cap integer; v_members integer; v_reserved integer; v_demo boolean; v_end timestamptz;
begin
  if tg_table_name='users' then
    v_school_id := new.school_id; v_role := new.role;
  else
    v_school_id := new.school_id; v_role := new.role;
  end if;
  if v_role not in ('teacher','student') or v_school_id is null then return new; end if;
  perform 1 from public.schools where id=v_school_id for update;
  select demo_only,demo_expires_at into v_demo,v_end from public.schools where id=v_school_id;
  if not coalesce(v_demo,false) or v_end is null or v_end<=now() then return new; end if;
  v_cap := case when v_role='teacher' then 2 else 3 end;
  select count(*) into v_members from public.users where school_id=v_school_id and role=v_role
    and (tg_table_name<>'users' or id::text<>coalesce(new.id::text,''));
  if tg_table_name='users' then
    if v_members>=v_cap then raise exception using errcode='P0001',message='DEMO_ROLE_SEATS_FULL'; end if;
    return new;
  end if;
  if v_role='teacher' and new.max_uses<>1 then raise exception using errcode='P0001',message='DEMO_ROLE_SEATS_FULL'; end if;
  select coalesce(sum(greatest(0,max_uses-used_count)),0) into v_reserved from public.school_invites
    where school_id=v_school_id and role=v_role and revoked_at is null and expires_at>now()
      and (tg_op='INSERT' or id::text<>new.id::text);
  if v_members+v_reserved+new.max_uses>v_cap then raise exception using errcode='P0001',message='DEMO_ROLE_SEATS_FULL'; end if;
  new.expires_at := least(new.expires_at,v_end);
  return new;
end $$;
drop trigger if exists school_trial_cap_users on public.users;
create trigger school_trial_cap_users before insert on public.users for each row execute function public.enforce_school_trial_member_cap();
drop trigger if exists school_trial_cap_invites on public.school_invites;
create trigger school_trial_cap_invites before insert on public.school_invites for each row execute function public.enforce_school_trial_member_cap();

-- Prevent direct database inserts from bypassing the one-assessment trial rule.
create or replace function public.enforce_school_trial_assessment_limit()
returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
declare v_school_id text; v_trial boolean; v_end timestamptz;
begin
  select school_id into v_school_id from public.users where id=new.user_id and role='student';
  if v_school_id is null then return new; end if;
  perform pg_advisory_xact_lock(hashtext('school-trial-assessment:'||new.user_id));
  select demo_only,demo_expires_at into v_trial,v_end from public.schools where id=v_school_id;
  if v_trial and v_end > now() and exists(select 1 from public.assessments where user_id=new.user_id) then
    raise exception using errcode='P0001',message='SCHOOL_TRIAL_ASSESSMENT_USED';
  end if;
  return new;
end $$;
drop trigger if exists school_trial_one_assessment on public.assessments;
create trigger school_trial_one_assessment before insert on public.assessments
for each row execute function public.enforce_school_trial_assessment_limit();

notify pgrst,'reload schema';
