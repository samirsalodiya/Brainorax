-- Record partner-to-school sales separately from Brainorax partner-plan sales.
-- The Razorpay payment belongs to the partner; this RPC atomically applies the
-- already verified sale and consumes the partner's seat/school allocation.

alter table public.partner_school_orders add column if not exists expires_at timestamptz;

create or replace function public.partner_create_school_order(
  p_order_id text, p_partner_id uuid, p_school_id text, p_seats integer, p_amount_paise integer
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_partner public.partners%rowtype;
  v_school public.schools%rowtype;
  v_used integer;
  v_active_schools integer;
  v_pending_seats integer;
  v_pending_schools integer;
begin
  if p_seats not in (100,300,500) or p_amount_paise < 100 then
    raise exception using errcode = 'P0001', message = 'PARTNER_SCHOOL_ORDER_INVALID';
  end if;
  select * into v_partner from public.partners where id = p_partner_id for update;
  if not found or v_partner.status <> 'active' or v_partner.plan_code = 'demo'
     or v_partner.plan_expires_at is null or v_partner.plan_expires_at <= now() then
    raise exception using errcode = 'P0001', message = 'PARTNER_PLAN_REQUIRED';
  end if;
  select * into v_school from public.schools where id = p_school_id and partner_id = p_partner_id for update;
  if not found then raise exception using errcode = 'P0001', message = 'PARTNER_SCHOOL_NOT_FOUND'; end if;
  update public.partner_school_orders set status = 'failed'
    where partner_id = p_partner_id and status = 'pending' and created_at <= now() - interval '30 minutes';
  if exists (select 1 from public.partner_school_orders where school_id = p_school_id and status = 'pending') then
    raise exception using errcode = 'P0001', message = 'PARTNER_SCHOOL_ORDER_PENDING';
  end if;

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
  insert into public.partner_school_orders(order_id,partner_id,school_id,seats,amount_paise,status,expires_at)
    values(p_order_id,p_partner_id,p_school_id,p_seats,p_amount_paise,'pending',now() + interval '30 minutes');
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
begin
  select * into v_order from public.partner_school_orders where order_id = p_order_id for update;
  if not found then raise exception using errcode = 'P0001', message = 'PARTNER_SCHOOL_ORDER_NOT_FOUND'; end if;
  if v_order.status = 'paid' then return jsonb_build_object('ok', true, 'already', true); end if;

  -- This existing atomic allocator enforces partner status, plan expiry,
  -- remaining seats, school limits and school ownership.
  v_result := public.partner_activate_school(v_order.partner_id, v_order.school_id, v_order.seats);

  update public.schools
     set plan_amount = round(v_order.amount_paise::numeric / 100)::integer,
         payment_status = 'paid'
   where id = v_order.school_id and partner_id = v_order.partner_id;
  update public.partner_school_orders
     set status = 'paid', payment_id = p_payment_id, paid_at = now()
   where order_id = p_order_id;
  return v_result || jsonb_build_object('orderId', p_order_id, 'paymentId', p_payment_id, 'amountPaise', v_order.amount_paise);
end;
$$;

revoke all on function public.partner_apply_school_payment(text,text) from public, anon, authenticated;
grant execute on function public.partner_apply_school_payment(text,text) to service_role;
revoke all on function public.partner_create_school_order(text,uuid,text,integer,integer) from public, anon, authenticated;
grant execute on function public.partner_create_school_order(text,uuid,text,integer,integer) to service_role;

notify pgrst, 'reload schema';
