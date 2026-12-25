-- Partner-funded school upgrades use the school/request IDs plus payment records;
-- no request code or activation code is generated or shared.
alter table public.partner_school_plan_requests
  alter column request_code_hash drop not null;

drop function if exists public.partner_fund_school_plan_request(uuid,text,text,text,text);
drop function if exists public.partner_fund_school_plan_request(uuid,text,text);

create function public.partner_fund_school_plan_request(
  p_request_id uuid,
  p_order_id text,
  p_payment_id text
)
returns jsonb
language plpgsql
security definer
set search_path=public,pg_temp
as $$
declare
  v_req public.partner_school_plan_requests%rowtype;
begin
  select * into v_req
    from public.partner_school_plan_requests
    where id=p_request_id
    for update;

  if not found or v_req.brainorax_order_id is distinct from p_order_id then
    raise exception using errcode='P0001',message='SCHOOL_PLAN_REQUEST_NOT_FOUND';
  end if;

  if v_req.status in ('funded','checkout_pending','paid') then
    if v_req.brainorax_payment_id = p_payment_id then
      return jsonb_build_object('ok',true,'already',true);
    end if;
    raise exception using errcode='P0001',message='SCHOOL_PLAN_REQUEST_ALREADY_FUNDED';
  end if;

  if v_req.status<>'requested' or v_req.request_expires_at<=now() then
    raise exception using errcode='P0001',message='SCHOOL_PLAN_REQUEST_EXPIRED';
  end if;

  update public.partner_school_plan_requests
    set status='funded',
        brainorax_payment_id=p_payment_id,
        funded_at=now(),
        request_expires_at=now()+interval '1 year'
    where id=p_request_id;

  return jsonb_build_object('ok',true,'already',false);
end;
$$;

revoke all on function public.partner_fund_school_plan_request(uuid,text,text)
  from public,anon,authenticated;
grant execute on function public.partner_fund_school_plan_request(uuid,text,text)
  to service_role;

notify pgrst,'reload schema';
