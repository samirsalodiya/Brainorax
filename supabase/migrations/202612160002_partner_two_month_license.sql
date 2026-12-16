-- Add the one-time 2-month partner license (₹3,000 + 18% GST = ₹3,540).
-- Existing commission and annual partner records remain valid for compatibility.

alter table public.partners
  drop constraint if exists partners_plan_code_check;
alter table public.partners
  add constraint partners_plan_code_check
  check (plan_code in ('demo','starter','growth','pro','license_2m','commission_30','commission_50','custom'));

alter table public.partner_plan_orders
  drop constraint if exists partner_plan_orders_plan_code_check;
alter table public.partner_plan_orders
  add constraint partner_plan_orders_plan_code_check
  check (plan_code in ('starter','growth','pro','topup_500','license_2m','commission_30','commission_50'));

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
  if not found then raise exception using errcode='P0001', message='PARTNER_NOT_FOUND'; end if;

  if v_order.plan_code = 'license_2m' then
    if v_order.amount_paise <> 354000 then
      raise exception using errcode='P0001', message='PARTNER_PLAN_AMOUNT_MISMATCH';
    end if;
    v_start := case
      when v_partner.plan_code = 'license_2m' and v_partner.plan_expires_at > now() then v_partner.plan_expires_at
      else now()
    end;
    update public.partners set
      plan_code = 'license_2m',
      seats_total = 2147483647,
      max_schools = 2147483647,
      plan_started_at = case when v_partner.plan_code = 'license_2m' and v_partner.plan_expires_at > now() then v_partner.plan_started_at else now() end,
      plan_expires_at = v_start + interval '2 months',
      status = 'active'
    where id = v_partner.id;
  elsif v_order.plan_code = 'topup_500' then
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
      plan_expires_at = v_start + interval '1 year',
      status = 'active'
    where id = v_partner.id;
  end if;

  update public.partner_plan_orders set status='paid',payment_id=p_payment_id,paid_at=now() where order_id=p_order_id;
  return jsonb_build_object('ok',true);
end;
$$;

revoke all on function public.partner_apply_plan_payment(text,text) from public, anon, authenticated;
grant execute on function public.partner_apply_plan_payment(text,text) to service_role;
