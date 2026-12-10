-- Replace new partner purchases with one monthly Brainorax-collected plan.
-- Existing yearly plans remain valid for already-active legacy partners.

alter table public.partners
  drop constraint if exists partners_plan_code_check;
alter table public.partners
  add constraint partners_plan_code_check
  check (plan_code in ('demo','starter','growth','pro','commission_50','custom'));
alter table public.partners add column if not exists payout_details_encrypted text;

alter table public.partner_plan_orders
  drop constraint if exists partner_plan_orders_plan_code_check;
alter table public.partner_plan_orders
  add constraint partner_plan_orders_plan_code_check
  check (plan_code in ('starter','growth','pro','topup_500','commission_50'));

alter table public.partner_school_orders
  add column if not exists gateway_mode text not null default 'partner',
  add column if not exists commission_rate_percent integer not null default 0;
alter table public.partner_school_orders
  drop constraint if exists partner_school_orders_gateway_mode_check;
alter table public.partner_school_orders
  add constraint partner_school_orders_gateway_mode_check check (gateway_mode in ('partner','brainorax'));
alter table public.partner_school_orders
  drop constraint if exists partner_school_orders_commission_rate_percent_check;
alter table public.partner_school_orders
  add constraint partner_school_orders_commission_rate_percent_check check (commission_rate_percent in (0,50));

create table if not exists public.partner_commissions (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners(id) on delete restrict,
  school_id text not null references public.schools(id) on delete restrict,
  school_order_id text not null unique references public.partner_school_orders(order_id) on delete restrict,
  student_seats integer not null check (student_seats in (100,300,500)),
  sale_amount_paise integer not null check (sale_amount_paise > 0),
  commission_rate_percent integer not null check (commission_rate_percent = 50),
  commission_amount_paise integer not null check (commission_amount_paise > 0),
  payout_due_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending','paid')),
  payment_reference text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists partner_commissions_partner_created_idx on public.partner_commissions(partner_id, created_at desc);
create index if not exists partner_commissions_due_idx on public.partner_commissions(status, payout_due_at);
alter table public.partner_commissions enable row level security;
revoke all on public.partner_commissions from public, anon, authenticated;
grant select, insert, update, delete on public.partner_commissions to service_role;

-- Let three full Monday-to-Friday working days pass after capture; payout is due the following workday.
create or replace function public.partner_commission_payout_due(p_paid_at timestamptz)
returns timestamptz
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v_date date := (p_paid_at at time zone 'Asia/Kolkata')::date;
  v_days integer := 0;
begin
  while v_days < 4 loop
    v_date := v_date + 1;
    if extract(isodow from v_date) between 1 and 5 then
      v_days := v_days + 1;
    end if;
  end loop;
  return (v_date + time '10:00') at time zone 'Asia/Kolkata';
end;
$$;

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
  elsif v_order.plan_code = 'commission_50' then
    if v_order.amount_paise <> 500000 then
      raise exception using errcode = 'P0001', message = 'PARTNER_PLAN_AMOUNT_MISMATCH';
    end if;
    v_start := greatest(now(), coalesce(v_partner.plan_expires_at, now()));
    update public.partners set
      plan_code = 'commission_50',
      seats_total = 2147483647,
      max_schools = 2147483647,
      plan_started_at = case when v_partner.plan_code = 'commission_50' and v_partner.plan_expires_at > now() then v_partner.plan_started_at else now() end,
      plan_expires_at = v_start + interval '1 month',
      status = 'active'
    where id = v_partner.id;
  else
    v_seats := case v_order.plan_code when 'starter' then 1000 when 'growth' then 5000 else 12000 end;
    v_max := case v_order.plan_code when 'starter' then 10 when 'growth' then 50 else 100 end;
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

  if v_partner.plan_code <> 'commission_50' then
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
  end if;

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
    subscription_ends_at = case
      when v_current > 0 then subscription_ends_at
      when v_partner.plan_code = 'commission_50' then now() + interval '1 year'
      else v_partner.plan_expires_at
    end
  where id = p_school_id;
  return jsonb_build_object('ok', true, 'seats', p_seats);
end;
$$;

create or replace function public.partner_create_school_order_v2(
  p_order_id text, p_partner_id uuid, p_school_id text, p_seats integer,
  p_amount_paise integer, p_gateway_mode text, p_commission_rate_percent integer
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_partner public.partners%rowtype;
  v_school public.schools%rowtype;
  v_used integer; v_active_schools integer; v_pending_seats integer; v_pending_schools integer;
begin
  if p_seats not in (100,300,500) or p_amount_paise < 100
     or p_gateway_mode not in ('partner','brainorax')
     or p_commission_rate_percent not in (0,50) then
    raise exception using errcode = 'P0001', message = 'PARTNER_SCHOOL_ORDER_INVALID';
  end if;
  select * into v_partner from public.partners where id = p_partner_id for update;
  if not found or v_partner.status <> 'active' or v_partner.plan_code = 'demo'
     or v_partner.plan_expires_at is null or v_partner.plan_expires_at <= now() then
    raise exception using errcode = 'P0001', message = 'PARTNER_PLAN_REQUIRED';
  end if;
  if (p_gateway_mode = 'brainorax' and (v_partner.plan_code <> 'commission_50' or p_commission_rate_percent <> 50))
     or (p_gateway_mode = 'partner' and (v_partner.plan_code in ('commission_50','demo') or p_commission_rate_percent <> 0)) then
    raise exception using errcode = 'P0001', message = 'PARTNER_GATEWAY_MODE_MISMATCH';
  end if;
  select * into v_school from public.schools where id = p_school_id and partner_id = p_partner_id for update;
  if not found then raise exception using errcode = 'P0001', message = 'PARTNER_SCHOOL_NOT_FOUND'; end if;
  update public.partner_school_orders set status = 'failed'
    where partner_id = p_partner_id and status = 'pending' and created_at <= now() - interval '30 minutes';
  if exists (select 1 from public.partner_school_orders where school_id = p_school_id and status = 'pending') then
    raise exception using errcode = 'P0001', message = 'PARTNER_SCHOOL_ORDER_PENDING';
  end if;

  if v_partner.plan_code <> 'commission_50' then
    select coalesce(sum(partner_student_seats),0), count(*) into v_used, v_active_schools
      from public.schools where partner_id = p_partner_id and not coalesce(demo_only,false)
        and coalesce(partner_student_seats,0) > 0 and (subscription_ends_at is null or subscription_ends_at > now());
    select coalesce(sum(seats),0), count(distinct school_id) into v_pending_seats, v_pending_schools
      from public.partner_school_orders where partner_id = p_partner_id and status = 'pending';
    if v_used + v_pending_seats + p_seats > v_partner.seats_total then
      raise exception using errcode = 'P0001', message = 'PARTNER_SEATS_EXHAUSTED';
    end if;
    if v_active_schools + v_pending_schools + 1 > v_partner.max_schools then
      raise exception using errcode = 'P0001', message = 'PARTNER_SCHOOL_LIMIT';
    end if;
  end if;
  insert into public.partner_school_orders(order_id,partner_id,school_id,seats,amount_paise,status,expires_at,gateway_mode,commission_rate_percent)
    values(p_order_id,p_partner_id,p_school_id,p_seats,p_amount_paise,'pending',now() + interval '30 minutes',p_gateway_mode,p_commission_rate_percent);
end;
$$;

create or replace function public.partner_apply_school_payment(p_order_id text, p_payment_id text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order public.partner_school_orders%rowtype;
  v_result jsonb;
  v_commission integer;
begin
  select * into v_order from public.partner_school_orders where order_id = p_order_id for update;
  if not found then raise exception using errcode = 'P0001', message = 'PARTNER_SCHOOL_ORDER_NOT_FOUND'; end if;
  if v_order.status = 'paid' then return jsonb_build_object('ok', true, 'already', true); end if;
  v_result := public.partner_activate_school(v_order.partner_id, v_order.school_id, v_order.seats);
  update public.schools
     set plan_amount = round(v_order.amount_paise::numeric / 100)::integer,
         payment_status = 'paid'
   where id = v_order.school_id and partner_id = v_order.partner_id;
  update public.partner_school_orders
     set status = 'paid', payment_id = p_payment_id, paid_at = now()
   where order_id = p_order_id;

  if v_order.gateway_mode = 'brainorax' and v_order.commission_rate_percent = 50 then
    v_commission := round(v_order.amount_paise::numeric * 0.50)::integer;
    insert into public.partner_commissions(
      partner_id, school_id, school_order_id, student_seats, sale_amount_paise,
      commission_rate_percent, commission_amount_paise, payout_due_at, status
    ) values (
      v_order.partner_id, v_order.school_id, p_order_id, v_order.seats, v_order.amount_paise,
      50, v_commission, public.partner_commission_payout_due(now()), 'pending'
    ) on conflict (school_order_id) do nothing;
  end if;
  return v_result || jsonb_build_object('orderId', p_order_id, 'paymentId', p_payment_id, 'amountPaise', v_order.amount_paise, 'commissionAmountPaise', v_commission);
end;
$$;

revoke all on function public.partner_commission_payout_due(timestamptz) from public, anon, authenticated;
revoke all on function public.partner_create_school_order_v2(text,uuid,text,integer,integer,text,integer) from public, anon, authenticated;
grant execute on function public.partner_create_school_order_v2(text,uuid,text,integer,integer,text,integer) to service_role;
revoke all on function public.partner_apply_plan_payment(text,text) from public, anon, authenticated;
revoke all on function public.partner_activate_school(uuid,text,integer) from public, anon, authenticated;
revoke all on function public.partner_apply_school_payment(text,text) from public, anon, authenticated;
grant execute on function public.partner_apply_plan_payment(text,text) to service_role;
grant execute on function public.partner_activate_school(uuid,text,integer) to service_role;
grant execute on function public.partner_apply_school_payment(text,text) to service_role;

create or replace function public.partner_mark_commission_paid(p_commission_id uuid, p_reference text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_commission public.partner_commissions%rowtype;
begin
  if length(trim(coalesce(p_reference,''))) < 4 or length(p_reference) > 120 then raise exception using errcode='P0001', message='PARTNER_PAYOUT_REFERENCE_REQUIRED'; end if;
  select * into v_commission from public.partner_commissions where id=p_commission_id for update;
  if not found then raise exception using errcode='P0001', message='PARTNER_COMMISSION_NOT_FOUND'; end if;
  if v_commission.status='paid' then return jsonb_build_object('ok',true,'already',true); end if;
  if v_commission.payout_due_at > now() then raise exception using errcode='P0001', message='PARTNER_PAYOUT_NOT_DUE'; end if;
  update public.partner_commissions set status='paid',payment_reference=trim(p_reference),paid_at=now() where id=p_commission_id;
  return jsonb_build_object('ok',true);
end; $$;
revoke all on function public.partner_mark_commission_paid(uuid,text) from public,anon,authenticated;
grant execute on function public.partner_mark_commission_paid(uuid,text) to service_role;

notify pgrst, 'reload schema';
