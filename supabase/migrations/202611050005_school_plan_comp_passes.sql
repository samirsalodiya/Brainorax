-- Admin-issued 100% complimentary institution plan grants.
-- This is separate from 50% coupons and records an auditable six-month grant.

create table if not exists public.school_plan_comp_passes (
  id uuid primary key default gen_random_uuid(),
  code_hash text not null unique,
  label text not null default 'Institution complimentary plan',
  eligible_plan_codes text[] not null default array['students_100','students_300','students_500'],
  max_redemptions integer not null default 1 check (max_redemptions between 1 and 100000),
  redeemed_count integer not null default 0 check (redeemed_count between 0 and max_redemptions),
  is_active boolean not null default true,
  expires_at timestamptz,
  created_by text references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint school_plan_comp_passes_plan_codes_check check (
    cardinality(eligible_plan_codes) > 0 and eligible_plan_codes <@ array['students_100','students_300','students_500']::text[]
  )
);

create table if not exists public.school_plan_comp_redemptions (
  id uuid primary key default gen_random_uuid(),
  pass_id uuid not null references public.school_plan_comp_passes(id) on delete restrict,
  school_id text not null references public.schools(id) on delete restrict,
  plan_code text not null check (plan_code in ('students_100','students_300','students_500')),
  granted_amount integer not null check (granted_amount > 0),
  granted_until timestamptz not null,
  created_at timestamptz not null default now(),
  unique (pass_id, school_id)
);

create index if not exists school_plan_comp_passes_created_idx
  on public.school_plan_comp_passes (created_at desc);
create index if not exists school_plan_comp_redemptions_school_idx
  on public.school_plan_comp_redemptions (school_id, created_at desc);

alter table public.school_plan_comp_passes enable row level security;
alter table public.school_plan_comp_redemptions enable row level security;
revoke all on public.school_plan_comp_passes from anon, authenticated;
revoke all on public.school_plan_comp_redemptions from anon, authenticated;

-- Complimentary is an explicit accounting/access state; it is never reported as paid.
alter table public.schools drop constraint if exists schools_payment_status_check;
alter table public.schools add constraint schools_payment_status_check
  check (payment_status in ('pending', 'paid', 'legacy', 'complimentary'));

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
  if exists (select 1 from public.schools where lower(email)=v_email)
     or exists (select 1 from public.users where phone=v_phone) then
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

-- Expire complimentary grants on the same six-month subscription clock as paid plans.
create extension if not exists pg_cron with schema pg_catalog;
do $$
declare existing_job bigint;
begin
  select jobid into existing_job from cron.job where jobname='brainorax-expire-school-subscriptions';
  if existing_job is not null then perform cron.unschedule(existing_job); end if;
  perform cron.schedule('brainorax-expire-school-subscriptions','*/5 * * * *',$job$
    update public.schools set status='paused'
    where demo_only=false and payment_status in ('paid','pending','complimentary')
      and status='active' and subscription_ends_at is not null and subscription_ends_at<=now();
  $job$);
end $$;

notify pgrst, 'reload schema';
