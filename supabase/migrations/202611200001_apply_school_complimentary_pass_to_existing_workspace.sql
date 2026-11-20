-- Let a signed-in principal apply an admin-issued complimentary pass to the
-- existing demo or expired workspace without creating a duplicate institution.
-- This remains separate from 50% discount coupons and records no paid revenue.

create or replace function public.apply_school_plan_comp_pass_to_workspace(
  p_code_hash text,
  p_school_id text,
  p_plan_code text
) returns jsonb
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_pass public.school_plan_comp_passes%rowtype;
  v_school public.schools%rowtype;
  v_now timestamptz := now();
  v_until timestamptz;
  v_seats integer;
  v_amount integer;
  v_demo_eligible boolean;
  v_term_eligible boolean;
begin
  v_seats := case p_plan_code
    when 'students_100' then 100
    when 'students_300' then 300
    when 'students_500' then 500
    else null
  end;
  if v_seats is null then
    raise exception using errcode='P0001', message='SCHOOL_COMP_PLAN_INVALID';
  end if;

  select * into v_school from public.schools where id=p_school_id for update;
  if not found then
    raise exception using errcode='P0001', message='SCHOOL_COMP_WORKSPACE_INVALID';
  end if;
  v_demo_eligible := v_school.demo_only and v_school.status in ('active','paused');
  v_term_eligible := not v_school.demo_only
    and v_school.payment_status in ('paid','pending','complimentary')
    and v_school.subscription_ends_at is not null
    and v_school.subscription_ends_at <= v_now;
  if not v_demo_eligible and not v_term_eligible then
    raise exception using errcode='P0001', message='SCHOOL_COMP_WORKSPACE_ACTIVE';
  end if;

  select * into v_pass from public.school_plan_comp_passes where code_hash=p_code_hash for update;
  if not found or not v_pass.is_active or (v_pass.expires_at is not null and v_pass.expires_at <= v_now) then
    raise exception using errcode='P0001', message='SCHOOL_COMP_PASS_INVALID';
  end if;
  if not (p_plan_code = any(v_pass.eligible_plan_codes)) then
    raise exception using errcode='P0001', message='SCHOOL_COMP_PASS_PLAN';
  end if;
  if v_pass.redeemed_count >= v_pass.max_redemptions
     or exists (select 1 from public.school_plan_comp_redemptions where pass_id=v_pass.id and school_id=p_school_id) then
    raise exception using errcode='P0001', message='SCHOOL_COMP_PASS_USED';
  end if;

  v_amount := case v_school.institution_type
    when 'school' then case p_plan_code when 'students_100' then 3999 when 'students_300' then 9999 when 'students_500' then 19999 end
    when 'college' then case p_plan_code when 'students_100' then 9999 when 'students_300' then 29999 when 'students_500' then 49999 end
    when 'university' then case p_plan_code when 'students_100' then 9999 when 'students_300' then 29999 when 'students_500' then 49999 end
    else null
  end;
  if v_amount is null then
    raise exception using errcode='P0001', message='SCHOOL_COMP_PLAN_INVALID';
  end if;

  v_until := v_now + interval '6 months';
  update public.schools set
    status='active',
    plan_code=p_plan_code,
    plan_amount=v_amount,
    seat_limit=v_seats,
    payment_status='complimentary',
    payment_order_id=null,
    subscription_started_at=v_now,
    subscription_ends_at=v_until,
    demo_only=false,
    demo_expires_at=null
  where id=p_school_id;

  insert into public.school_plan_comp_redemptions(pass_id,school_id,plan_code,granted_amount,granted_until)
  values (v_pass.id,p_school_id,p_plan_code,v_amount,v_until);
  update public.school_plan_comp_passes set redeemed_count=redeemed_count+1 where id=v_pass.id;

  return jsonb_build_object('school_id',p_school_id,'subscription_ends_at',v_until,'payment_status','complimentary','plan_code',p_plan_code,'seat_limit',v_seats);
end;
$$;

revoke all on function public.apply_school_plan_comp_pass_to_workspace(text,text,text) from public, anon, authenticated;
grant execute on function public.apply_school_plan_comp_pass_to_workspace(text,text,text) to service_role;

notify pgrst, 'reload schema';
