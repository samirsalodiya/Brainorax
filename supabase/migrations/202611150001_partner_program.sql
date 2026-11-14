-- Brainorax Partner (reseller) program.
-- Partners buy a yearly seat pool from Brainorax, then provision and sell
-- institution workspaces to schools using their own Razorpay account.

create table if not exists public.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company text not null,
  email text not null,
  phone text not null,
  city text,
  state text,
  pan text,
  gst text,
  expected_schools integer,
  password_hash text not null,
  password_salt text not null,
  status text not null default 'active' check (status in ('active','blocked')),
  plan_code text not null default 'demo' check (plan_code in ('demo','starter','growth','pro')),
  seats_total integer not null default 0 check (seats_total >= 0),
  max_schools integer not null default 0 check (max_schools >= 0),
  plan_started_at timestamptz,
  plan_expires_at timestamptz,
  demo_expires_at timestamptz not null default (now() + interval '48 hours'),
  logo_url text,
  brand_name text,
  price_students_100 integer check (price_students_100 is null or price_students_100 between 1 and 10000000),
  price_students_300 integer check (price_students_300 is null or price_students_300 between 1 and 10000000),
  price_students_500 integer check (price_students_500 is null or price_students_500 between 1 and 10000000),
  gateway_key_id text,
  gateway_secret_encrypted text,
  created_at timestamptz not null default now()
);
create unique index if not exists partners_email_unique on public.partners (lower(email));

create table if not exists public.partner_plan_orders (
  order_id text primary key,
  partner_id uuid not null references public.partners(id) on delete cascade,
  plan_code text not null check (plan_code in ('starter','growth','pro','topup_500')),
  amount_paise integer not null check (amount_paise > 0),
  status text not null default 'pending' check (status in ('pending','paid','failed')),
  payment_id text unique,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create table if not exists public.partner_school_orders (
  order_id text primary key,
  partner_id uuid not null references public.partners(id) on delete cascade,
  school_id text not null references public.schools(id) on delete cascade,
  seats integer not null check (seats in (100,300,500)),
  amount_paise integer not null check (amount_paise > 0),
  status text not null default 'pending' check (status in ('pending','paid','failed')),
  payment_id text unique,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

alter table public.schools add column if not exists partner_id uuid references public.partners(id) on delete set null;
alter table public.schools add column if not exists partner_student_seats integer;
create index if not exists schools_partner_idx on public.schools (partner_id);

alter table public.partners enable row level security;
alter table public.partner_plan_orders enable row level security;
alter table public.partner_school_orders enable row level security;
revoke all on public.partners, public.partner_plan_orders, public.partner_school_orders from public, anon, authenticated;
grant select, insert, update, delete on public.partners, public.partner_plan_orders, public.partner_school_orders to service_role;

-- Apply a verified Brainorax plan payment exactly once.
create or replace function public.partner_apply_plan_payment(p_order_id text, p_payment_id text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order public.partner_plan_orders%rowtype;
  v_partner public.partners%rowtype;
  v_seats integer; v_max integer; v_start timestamptz;
begin
  select * into v_order from public.partner_plan_orders where order_id = p_order_id for update;
  if not found then raise exception using errcode = 'P0001', message = 'PARTNER_ORDER_NOT_FOUND'; end if;
  if v_order.status = 'paid' then return jsonb_build_object('ok', true, 'already', true); end if;
  select * into v_partner from public.partners where id = v_order.partner_id for update;

  if v_order.plan_code = 'topup_500' then
    if v_partner.plan_code = 'demo' or v_partner.plan_expires_at is null or v_partner.plan_expires_at <= now() then
      raise exception using errcode = 'P0001', message = 'PARTNER_TOPUP_NEEDS_PLAN';
    end if;
    update public.partners set seats_total = seats_total + 500 where id = v_partner.id;
  else
    v_seats := case v_order.plan_code when 'starter' then 1000 when 'growth' then 5000 else 12000 end;
    v_max := case v_order.plan_code when 'starter' then 10 when 'growth' then 50 else 100 end;
    -- Renewing early extends from the current expiry; capacity never shrinks below the larger plan.
    v_start := greatest(now(), coalesce(v_partner.plan_expires_at, now()));
    update public.partners set
      plan_code = v_order.plan_code,
      seats_total = case when plan_expires_at > now() then greatest(seats_total, v_seats) else v_seats end,
      max_schools = case when plan_expires_at > now() then greatest(max_schools, v_max) else v_max end,
      plan_started_at = coalesce(case when plan_expires_at > now() then plan_started_at end, now()),
      plan_expires_at = v_start + interval '1 year'
    where id = v_partner.id;
  end if;
  update public.partner_plan_orders set status = 'paid', payment_id = p_payment_id, paid_at = now() where order_id = p_order_id;
  return jsonb_build_object('ok', true);
end;
$$;

-- Convert a partner's demo (or expired) school into an active paid workspace,
-- enforcing the partner's seat pool and school cap atomically.
create or replace function public.partner_activate_school(p_partner_id uuid, p_school_id text, p_seats integer)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_partner public.partners%rowtype;
  v_school public.schools%rowtype;
  v_used integer; v_count integer; v_current integer := 0;
begin
  if p_seats not in (100,300,500) then raise exception using errcode = 'P0001', message = 'PARTNER_SEATS_INVALID'; end if;
  select * into v_partner from public.partners where id = p_partner_id for update;
  if not found or v_partner.status <> 'active' then raise exception using errcode = 'P0001', message = 'PARTNER_INACTIVE'; end if;
  if v_partner.plan_code = 'demo' or v_partner.plan_expires_at is null or v_partner.plan_expires_at <= now() then
    raise exception using errcode = 'P0001', message = 'PARTNER_PLAN_REQUIRED';
  end if;
  select * into v_school from public.schools where id = p_school_id and partner_id = p_partner_id for update;
  if not found then raise exception using errcode = 'P0001', message = 'PARTNER_SCHOOL_NOT_FOUND'; end if;
  if not coalesce(v_school.demo_only, false) and coalesce(v_school.partner_student_seats, 0) > 0
     and (v_school.subscription_ends_at is null or v_school.subscription_ends_at > now()) then
    v_current := v_school.partner_student_seats;
  end if;

  select coalesce(sum(partner_student_seats), 0), count(*) into v_used, v_count
  from public.schools
  where partner_id = p_partner_id and not coalesce(demo_only, false) and coalesce(partner_student_seats, 0) > 0
    and (subscription_ends_at is null or subscription_ends_at > now());

  if v_used - v_current + p_seats > v_partner.seats_total then
    raise exception using errcode = 'P0001', message = 'PARTNER_SEATS_EXHAUSTED';
  end if;
  if v_current = 0 and v_count + 1 > v_partner.max_schools then
    raise exception using errcode = 'P0001', message = 'PARTNER_SCHOOL_LIMIT';
  end if;

  -- 20 teacher accounts are included on top of the student allocation.
  update public.schools set
    demo_only = false,
    demo_expires_at = null,
    status = 'active',
    plan_code = 'partner_managed',
    plan_amount = 0,
    payment_status = 'complimentary',
    seat_limit = p_seats + 20,
    partner_student_seats = p_seats,
    subscription_started_at = coalesce(case when v_current > 0 then subscription_started_at end, now()),
    subscription_ends_at = case when v_current > 0 then subscription_ends_at else v_partner.plan_expires_at end
  where id = p_school_id;
  return jsonb_build_object('ok', true, 'seats', p_seats);
end;
$$;

revoke all on function public.partner_apply_plan_payment(text,text) from public, anon, authenticated;
revoke all on function public.partner_activate_school(uuid,text,integer) from public, anon, authenticated;
grant execute on function public.partner_apply_plan_payment(text,text) to service_role;
grant execute on function public.partner_activate_school(uuid,text,integer) to service_role;

notify pgrst, 'reload schema';
