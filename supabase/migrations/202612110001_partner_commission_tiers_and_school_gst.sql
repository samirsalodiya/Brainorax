-- Add the monthly 30% partner tier and calculate standard partner commission
-- from the school plan fee before GST. School checkout continues to collect
-- the fixed pre-tax plan price plus 18% GST.

alter table public.partners drop constraint if exists partners_plan_code_check;
alter table public.partners add constraint partners_plan_code_check
  check (plan_code in ('demo','starter','growth','pro','commission_30','commission_50','custom'));

alter table public.partner_plan_orders drop constraint if exists partner_plan_orders_plan_code_check;
alter table public.partner_plan_orders add constraint partner_plan_orders_plan_code_check
  check (plan_code in ('starter','growth','pro','topup_500','commission_30','commission_50'));

alter table public.partner_school_orders
  add column if not exists commission_base_paise integer not null default 0;
alter table public.partner_school_orders drop constraint if exists partner_school_orders_commission_rate_percent_check;
alter table public.partner_school_orders add constraint partner_school_orders_commission_rate_percent_check
  check (commission_rate_percent in (0,30,50));

alter table public.partner_commissions drop constraint if exists partner_commissions_commission_rate_percent_check;
alter table public.partner_commissions add constraint partner_commissions_commission_rate_percent_check
  check (commission_rate_percent in (30,50));

create or replace function public.partner_apply_plan_payment(p_order_id text, p_payment_id text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_order public.partner_plan_orders%rowtype;
  v_partner public.partners%rowtype;
  v_seats integer; v_max integer; v_start timestamptz; v_expected_amount integer;
begin
  select * into v_order from public.partner_plan_orders where order_id = p_order_id for update;
  if not found then raise exception using errcode='P0001', message='PARTNER_ORDER_NOT_FOUND'; end if;
  if v_order.status = 'paid' then return jsonb_build_object('ok',true,'already',true); end if;
  select * into v_partner from public.partners where id = v_order.partner_id for update;

  if v_order.plan_code = 'topup_500' then
    if v_partner.plan_code = 'demo' or v_partner.plan_expires_at is null or v_partner.plan_expires_at <= now() then
      raise exception using errcode='P0001', message='PARTNER_TOPUP_NEEDS_PLAN';
    end if;
    update public.partners set seats_total = seats_total + 500 where id = v_partner.id;
  elsif v_order.plan_code in ('commission_30','commission_50') then
    v_expected_amount := case v_order.plan_code when 'commission_30' then 300000 else 500000 end;
    if v_order.amount_paise <> v_expected_amount then
      raise exception using errcode='P0001', message='PARTNER_PLAN_AMOUNT_MISMATCH';
    end if;
    v_start := greatest(now(), coalesce(v_partner.plan_expires_at, now()));
    update public.partners set
      plan_code = v_order.plan_code,
      seats_total = 2147483647,
      max_schools = 2147483647,
      plan_started_at = case when v_partner.plan_code in ('commission_30','commission_50') and v_partner.plan_expires_at > now() then v_partner.plan_started_at else now() end,
      plan_expires_at = v_start + interval '1 month',
      status = 'active'
    where id = v_partner.id;
  else
    v_seats := case v_order.plan_code when 'starter' then 1000 when 'growth' then 5000 else 12000 end;
    v_max := case v_order.plan_code when 'starter' then 10 when 'growth' then 50 else 100 end;
    v_start := greatest(now(), coalesce(v_partner.plan_expires_at, now()));
    update public.partners set
      plan_code = v_order.plan_code,
      seats_total = case when plan_expires_at > now() then greatest(seats_total,v_seats) else v_seats end,
      max_schools = case when plan_expires_at > now() then greatest(max_schools,v_max) else v_max end,
      plan_started_at = coalesce(case when plan_expires_at > now() then plan_started_at end,now()),
      plan_expires_at = v_start + interval '1 year'
    where id = v_partner.id;
  end if;
  update public.partner_plan_orders set status='paid',payment_id=p_payment_id,paid_at=now() where order_id=p_order_id;
  return jsonb_build_object('ok',true);
end;
$$;

create or replace function public.partner_activate_school(p_partner_id uuid, p_school_id text, p_seats integer)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_partner public.partners%rowtype;
  v_school public.schools%rowtype;
  v_used integer; v_count integer; v_current integer := 0;
  v_commission_plan boolean;
begin
  if p_seats not in (100,300,500) then raise exception using errcode='P0001', message='PARTNER_SEATS_INVALID'; end if;
  select * into v_partner from public.partners where id=p_partner_id for update;
  if not found or v_partner.status <> 'active' then raise exception using errcode='P0001', message='PARTNER_INACTIVE'; end if;
  if v_partner.plan_code='demo' or v_partner.plan_expires_at is null or v_partner.plan_expires_at <= now() then
    raise exception using errcode='P0001', message='PARTNER_PLAN_REQUIRED';
  end if;
  v_commission_plan := v_partner.plan_code in ('commission_30','commission_50');
  select * into v_school from public.schools where id=p_school_id and partner_id=p_partner_id for update;
  if not found then raise exception using errcode='P0001', message='PARTNER_SCHOOL_NOT_FOUND'; end if;
  if not coalesce(v_school.demo_only,false) and coalesce(v_school.partner_student_seats,0)>0
     and (v_school.subscription_ends_at is null or v_school.subscription_ends_at>now()) then
    v_current := v_school.partner_student_seats;
  end if;
  if not v_commission_plan then
    select coalesce(sum(partner_student_seats),0),count(*) into v_used,v_count from public.schools
      where partner_id=p_partner_id and not coalesce(demo_only,false) and coalesce(partner_student_seats,0)>0
        and (subscription_ends_at is null or subscription_ends_at>now());
    if v_used-v_current+p_seats>v_partner.seats_total then raise exception using errcode='P0001',message='PARTNER_SEATS_EXHAUSTED'; end if;
    if v_current=0 and v_count+1>v_partner.max_schools then raise exception using errcode='P0001',message='PARTNER_SCHOOL_LIMIT'; end if;
  end if;
  update public.schools set demo_only=false,demo_expires_at=null,status='active',plan_code='partner_managed',plan_amount=0,
    payment_status='complimentary',seat_limit=p_seats+20,partner_student_seats=p_seats,
    subscription_started_at=coalesce(case when v_current>0 then subscription_started_at end,now()),
    subscription_ends_at=case when v_current>0 then subscription_ends_at when v_commission_plan then now()+interval '1 year' else v_partner.plan_expires_at end
    where id=p_school_id;
  return jsonb_build_object('ok',true,'seats',p_seats);
end;
$$;

drop function if exists public.partner_create_school_order_v2(text,uuid,text,integer,integer,text,integer);
create function public.partner_create_school_order_v2(
  p_order_id text, p_partner_id uuid, p_school_id text, p_seats integer,
  p_amount_paise integer, p_gateway_mode text, p_commission_rate_percent integer,
  p_commission_base_paise integer
)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_partner public.partners%rowtype;
  v_school public.schools%rowtype;
  v_used integer; v_active_schools integer; v_pending_seats integer; v_pending_schools integer;
  v_is_commission boolean; v_expected_rate integer; v_expected_base integer; v_expected_total integer;
begin
  if p_seats not in (100,300,500) or p_amount_paise<100 or p_gateway_mode not in ('partner','brainorax')
     or p_commission_rate_percent not in (0,30,50) or p_commission_base_paise<0 then
    raise exception using errcode='P0001',message='PARTNER_SCHOOL_ORDER_INVALID';
  end if;
  select * into v_partner from public.partners where id=p_partner_id for update;
  if not found or v_partner.status<>'active' or v_partner.plan_code='demo' or v_partner.plan_expires_at is null or v_partner.plan_expires_at<=now() then
    raise exception using errcode='P0001',message='PARTNER_PLAN_REQUIRED';
  end if;
  v_is_commission := v_partner.plan_code in ('commission_30','commission_50');
  v_expected_rate := case v_partner.plan_code when 'commission_30' then 30 when 'commission_50' then 50 else 0 end;
  v_expected_base := case p_seats when 100 then 399900 when 300 then 999900 else 1999900 end;
  v_expected_total := v_expected_base + round((v_expected_base::numeric/100)*18/100)::integer*100;
  if (p_gateway_mode='brainorax' and (not v_is_commission or p_commission_rate_percent<>v_expected_rate or p_commission_base_paise<>v_expected_base or p_amount_paise<>v_expected_total))
     or (p_gateway_mode='partner' and (v_is_commission or p_commission_rate_percent<>0 or p_commission_base_paise<>0)) then
    raise exception using errcode='P0001',message='PARTNER_GATEWAY_MODE_MISMATCH';
  end if;
  select * into v_school from public.schools where id=p_school_id and partner_id=p_partner_id for update;
  if not found then raise exception using errcode='P0001',message='PARTNER_SCHOOL_NOT_FOUND'; end if;
  update public.partner_school_orders set status='failed' where partner_id=p_partner_id and status='pending' and created_at<=now()-interval '30 minutes';
  if exists(select 1 from public.partner_school_orders where school_id=p_school_id and status='pending') then raise exception using errcode='P0001',message='PARTNER_SCHOOL_ORDER_PENDING'; end if;
  if not v_is_commission then
    select coalesce(sum(partner_student_seats),0),count(*) into v_used,v_active_schools from public.schools
      where partner_id=p_partner_id and not coalesce(demo_only,false) and coalesce(partner_student_seats,0)>0 and (subscription_ends_at is null or subscription_ends_at>now());
    select coalesce(sum(seats),0),count(distinct school_id) into v_pending_seats,v_pending_schools from public.partner_school_orders where partner_id=p_partner_id and status='pending';
    if v_used+v_pending_seats+p_seats>v_partner.seats_total then raise exception using errcode='P0001',message='PARTNER_SEATS_EXHAUSTED'; end if;
    if v_active_schools+v_pending_schools+1>v_partner.max_schools then raise exception using errcode='P0001',message='PARTNER_SCHOOL_LIMIT'; end if;
  end if;
  insert into public.partner_school_orders(order_id,partner_id,school_id,seats,amount_paise,status,expires_at,gateway_mode,commission_rate_percent,commission_base_paise)
    values(p_order_id,p_partner_id,p_school_id,p_seats,p_amount_paise,'pending',now()+interval '30 minutes',p_gateway_mode,p_commission_rate_percent,p_commission_base_paise);
end;
$$;

create or replace function public.partner_apply_school_payment(p_order_id text,p_payment_id text)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare
  v_order public.partner_school_orders%rowtype;
  v_result jsonb;
  v_commission integer := 0;
begin
  select * into v_order from public.partner_school_orders where order_id=p_order_id for update;
  if not found then raise exception using errcode='P0001',message='PARTNER_SCHOOL_ORDER_NOT_FOUND'; end if;
  if v_order.status='paid' then return jsonb_build_object('ok',true,'already',true); end if;
  v_result:=public.partner_activate_school(v_order.partner_id,v_order.school_id,v_order.seats);
  update public.schools set plan_amount=round(v_order.amount_paise::numeric/100)::integer,payment_status='paid'
    where id=v_order.school_id and partner_id=v_order.partner_id;
  update public.partner_school_orders set status='paid',payment_id=p_payment_id,paid_at=now() where order_id=p_order_id;
  if v_order.gateway_mode='brainorax' and v_order.commission_rate_percent in (30,50) then
    v_commission:=round(v_order.commission_base_paise::numeric*v_order.commission_rate_percent/100)::integer;
    insert into public.partner_commissions(partner_id,school_id,school_order_id,student_seats,sale_amount_paise,commission_rate_percent,commission_amount_paise,payout_due_at,status)
      values(v_order.partner_id,v_order.school_id,p_order_id,v_order.seats,v_order.amount_paise,v_order.commission_rate_percent,v_commission,public.partner_commission_payout_due(now()),'pending')
      on conflict(school_order_id) do nothing;
  end if;
  return v_result||jsonb_build_object('orderId',p_order_id,'paymentId',p_payment_id,'amountPaise',v_order.amount_paise,'commissionAmountPaise',v_commission);
end;
$$;

revoke all on function public.partner_create_school_order_v2(text,uuid,text,integer,integer,text,integer,integer) from public,anon,authenticated;
grant execute on function public.partner_create_school_order_v2(text,uuid,text,integer,integer,text,integer,integer) to service_role;
revoke all on function public.partner_apply_plan_payment(text,text) from public,anon,authenticated;
grant execute on function public.partner_apply_plan_payment(text,text) to service_role;
revoke all on function public.partner_activate_school(uuid,text,integer) from public,anon,authenticated;
grant execute on function public.partner_activate_school(uuid,text,integer) to service_role;
revoke all on function public.partner_apply_school_payment(text,text) from public,anon,authenticated;
grant execute on function public.partner_apply_school_payment(text,text) to service_role;

notify pgrst,'reload schema';
