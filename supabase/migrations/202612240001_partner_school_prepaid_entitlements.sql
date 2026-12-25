-- Two-sided school activation: partner prepays Brainorax, then the school pays
-- the partner. Codes are stored only as SHA-256 hashes and are school-bound.
alter table public.partners drop constraint if exists partners_price_students_100_check;
alter table public.partners drop constraint if exists partners_price_students_300_check;
alter table public.partners drop constraint if exists partners_price_students_500_check;
alter table public.partners add column if not exists price_students_150 integer;
alter table public.partners add column if not exists price_students_400 integer;
alter table public.partners add column if not exists price_students_600 integer;
do $$
begin
  if (select count(*) from information_schema.columns where table_schema='public' and table_name='partners' and column_name in ('price_students_100','price_students_300','price_students_500'))=3 then
    execute 'update public.partners set price_students_150=coalesce(price_students_150,price_students_100), price_students_400=coalesce(price_students_400,price_students_300), price_students_600=coalesce(price_students_600,price_students_500)';
  end if;
end $$;
alter table public.partners drop column if exists price_students_100;
alter table public.partners drop column if exists price_students_300;
alter table public.partners drop column if exists price_students_500;
alter table public.partners drop constraint if exists partners_price_students_150_check;
alter table public.partners add constraint partners_price_students_150_check check (price_students_150 is null or price_students_150 between 1 and 10000000);
alter table public.partners drop constraint if exists partners_price_students_400_check;
alter table public.partners add constraint partners_price_students_400_check check (price_students_400 is null or price_students_400 between 1 and 10000000);
alter table public.partners drop constraint if exists partners_price_students_600_check;
alter table public.partners add constraint partners_price_students_600_check check (price_students_600 is null or price_students_600 between 1 and 10000000);

alter table public.partner_school_orders drop constraint if exists partner_school_orders_seats_check;
alter table public.partner_school_orders add constraint partner_school_orders_seats_check check (seats in (100,150,300,400,500,600));
alter table public.schools drop constraint if exists schools_plan_code_check;
-- Preserve old plan labels already in use while restricting future writes to
-- those existing values plus the current/legacy catalogue.
do $$
declare v_plan_codes text;
begin
  select string_agg(quote_literal(plan_code), ',') into v_plan_codes
  from (
    select distinct plan_code from public.schools where plan_code is not null
    union
    select unnest(array['legacy','students_100','students_300','students_500','students_150','students_400','students_600','custom'])
  ) codes;
  execute format('alter table public.schools add constraint schools_plan_code_check check (plan_code is null or plan_code in (%s))', v_plan_codes);
end $$;

alter table public.school_plan_coupons drop constraint if exists school_plan_coupons_plan_codes_check;
alter table public.school_plan_coupons add constraint school_plan_coupons_plan_codes_check check (cardinality(eligible_plan_codes)>0 and eligible_plan_codes <@ array['students_100','students_300','students_500','students_150','students_400','students_600']::text[]);
alter table public.school_plan_coupon_redemptions drop constraint if exists school_plan_coupon_redemptions_plan_code_check;
alter table public.school_plan_coupon_redemptions add constraint school_plan_coupon_redemptions_plan_code_check check (plan_code in ('students_100','students_300','students_500','students_150','students_400','students_600'));
alter table public.school_plan_comp_passes drop constraint if exists school_plan_comp_passes_plan_codes_check;
alter table public.school_plan_comp_passes add constraint school_plan_comp_passes_plan_codes_check check (cardinality(eligible_plan_codes)>0 and eligible_plan_codes <@ array['students_100','students_300','students_500','students_150','students_400','students_600']::text[]);
alter table public.school_plan_comp_redemptions drop constraint if exists school_plan_comp_redemptions_plan_code_check;
alter table public.school_plan_comp_redemptions add constraint school_plan_comp_redemptions_plan_code_check check (plan_code in ('students_100','students_300','students_500','students_150','students_400','students_600'));
create table if not exists public.partner_school_plan_requests (
  id uuid primary key default gen_random_uuid(),
  school_id text not null references public.schools(id) on delete cascade,
  partner_id uuid not null references public.partners(id) on delete cascade,
  plan_code text not null check (plan_code in ('students_150','students_400','students_600')),
  seats integer not null check (seats in (150,400,600)),
  constraint partner_school_plan_requests_plan_seat_match check ((plan_code='students_150' and seats=150) or (plan_code='students_400' and seats=400) or (plan_code='students_600' and seats=600)),
  request_code_hash text not null unique,
  status text not null default 'requested' check (status in ('requested','funded','checkout_pending','paid','expired','cancelled')),
  request_expires_at timestamptz not null default (now()+interval '30 days'),
  brainorax_order_id text unique,
  brainorax_payment_id text unique,
  activation_code_hash text unique,
  activation_code_encrypted text,
  partner_order_id text unique,
  partner_payment_id text unique,
  created_at timestamptz not null default now(),
  funded_at timestamptz,
  paid_at timestamptz
);
create unique index if not exists partner_school_one_open_plan_request on public.partner_school_plan_requests(school_id) where status in ('requested','funded','checkout_pending');
alter table public.partner_school_plan_requests enable row level security;
revoke all on public.partner_school_plan_requests from public,anon,authenticated;
grant select,insert,update,delete on public.partner_school_plan_requests to service_role;

create table if not exists public.partner_school_retail_orders (
  order_id text primary key,
  request_id uuid not null references public.partner_school_plan_requests(id) on delete restrict,
  partner_id uuid not null references public.partners(id) on delete restrict,
  school_id text not null references public.schools(id) on delete restrict,
  seats integer not null check (seats in (150,400,600)),
  amount_paise integer not null check (amount_paise>0),
  status text not null default 'pending' check (status in ('pending','paid','failed')),
  payment_id text unique,
  created_at timestamptz not null default now(), paid_at timestamptz
);
alter table public.partner_school_retail_orders enable row level security;
revoke all on public.partner_school_retail_orders from public,anon,authenticated;
grant select,insert,update,delete on public.partner_school_retail_orders to service_role;

drop function if exists public.partner_fund_school_plan_request(uuid,text,text,text);
create or replace function public.partner_fund_school_plan_request(p_request_id uuid,p_order_id text,p_payment_id text,p_activation_hash text,p_activation_encrypted text)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_req public.partner_school_plan_requests%rowtype;
begin
  select * into v_req from public.partner_school_plan_requests where id=p_request_id for update;
  if not found or v_req.brainorax_order_id is distinct from p_order_id then raise exception using errcode='P0001',message='SCHOOL_PLAN_REQUEST_NOT_FOUND'; end if;
  if v_req.status in ('funded','checkout_pending','paid') then return jsonb_build_object('ok',true,'already',true); end if;
  if v_req.status<>'requested' or v_req.request_expires_at<=now() then raise exception using errcode='P0001',message='SCHOOL_PLAN_REQUEST_EXPIRED'; end if;
  update public.partner_school_plan_requests set status='funded',brainorax_payment_id=p_payment_id,activation_code_hash=p_activation_hash,activation_code_encrypted=p_activation_encrypted,funded_at=now(),request_expires_at=now()+interval '1 year' where id=p_request_id;
  return jsonb_build_object('ok',true);
end; $$;

create or replace function public.partner_start_school_plan_checkout(p_request_id uuid,p_school_id text,p_order_id text)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_req public.partner_school_plan_requests%rowtype;
begin
  select * into v_req from public.partner_school_plan_requests where id=p_request_id and school_id=p_school_id for update;
  if not found or v_req.status not in ('funded','checkout_pending') or v_req.request_expires_at<=now() then raise exception using errcode='P0001',message='SCHOOL_ACTIVATION_CODE_INVALID'; end if;
  update public.partner_school_plan_requests set status='checkout_pending',partner_order_id=p_order_id where id=p_request_id;
  return jsonb_build_object('ok',true);
end; $$;

create or replace function public.partner_apply_school_retail_payment(p_request_id uuid,p_school_id text,p_order_id text,p_payment_id text)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare v_req public.partner_school_plan_requests%rowtype; v_end timestamptz;
begin
  select * into v_req from public.partner_school_plan_requests where id=p_request_id and school_id=p_school_id for update;
  if not found or v_req.partner_order_id is distinct from p_order_id then raise exception using errcode='P0001',message='SCHOOL_ACTIVATION_CODE_INVALID'; end if;
  if v_req.status='paid' and v_req.partner_payment_id=p_payment_id then return jsonb_build_object('ok',true,'already',true); end if;
  if v_req.status<>'checkout_pending' then raise exception using errcode='P0001',message='SCHOOL_CHECKOUT_NOT_PENDING'; end if;
  v_end:=now()+interval '1 year';
  update public.schools set plan_code=v_req.plan_code,plan_amount=round((select amount_paise from public.partner_school_retail_orders where order_id=p_order_id)/100.0)::integer,seat_limit=v_req.seats,partner_student_seats=v_req.seats,demo_only=false,status='active',payment_status='paid',payment_reference=p_payment_id,payment_order_id=p_order_id,subscription_started_at=now(),subscription_ends_at=v_end,demo_expires_at=null where id=p_school_id and partner_id=v_req.partner_id;
  if not found then raise exception using errcode='P0001',message='PARTNER_SCHOOL_NOT_FOUND'; end if;
  update public.partner_school_plan_requests set status='paid',partner_payment_id=p_payment_id,paid_at=now() where id=p_request_id;
  update public.partner_school_retail_orders set status='paid',payment_id=p_payment_id,paid_at=now() where order_id=p_order_id;
  return jsonb_build_object('ok',true,'schoolId',p_school_id,'seats',v_req.seats);
end; $$;

revoke all on function public.partner_fund_school_plan_request(uuid,text,text,text,text) from public,anon,authenticated;
revoke all on function public.partner_start_school_plan_checkout(uuid,text,text) from public,anon,authenticated;
revoke all on function public.partner_apply_school_retail_payment(uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.partner_fund_school_plan_request(uuid,text,text,text,text) to service_role;
grant execute on function public.partner_start_school_plan_checkout(uuid,text,text) to service_role;
grant execute on function public.partner_apply_school_retail_payment(uuid,text,text,text) to service_role;
notify pgrst,'reload schema';


-- Accept the new 150/400/600 capacities in the existing free-pass and coupon flows.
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
  v_email text := lower(btrim(p_school->>'email'));
  v_phone text := regexp_replace(coalesce(p_principal->>'phone',''), '\D', '', 'g');
  v_now timestamptz := now();
  v_until timestamptz;
begin
  if p_plan_code not in ('students_100','students_300','students_500','students_150','students_400','students_600')
     or (p_plan_code = 'students_100' and (p_plan_amount <> 3999 or p_seat_limit <> 100))
     or (p_plan_code = 'students_300' and (p_plan_amount <> 9999 or p_seat_limit <> 300))
     or (p_plan_code = 'students_500' and (p_plan_amount <> 19999 or p_seat_limit <> 500))
     or (p_plan_code = 'students_150' and (p_plan_amount <> 4719 or p_seat_limit <> 150))
     or (p_plan_code = 'students_400' and (p_plan_amount <> 11799 or p_seat_limit <> 400))
     or (p_plan_code = 'students_600' and (p_plan_amount <> 23599 or p_seat_limit <> 600)) then
    raise exception using errcode='P0001', message='SCHOOL_COMP_PLAN_INVALID';
  end if;
  if not (p_school->>'institution_type' = any(array['school','college','university','institute']))
     or coalesce(array_length(p_categories,1),0)=0
     or exists (select 1 from unnest(p_categories) c where c not in ('Class 9–10','Class 11–12','After Graduate'))
     or coalesce(v_email, '') = '' or length(v_phone) <> 10 then
    raise exception using errcode='P0001', message='SCHOOL_COMP_DETAILS_INVALID';
  end if;

  -- Serialize registrations for the same work email and pass so the configured
  -- redemption limit remains accurate when multiple institutions redeem at once.
  perform pg_advisory_xact_lock(hashtext(v_email));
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
  if exists (select 1 from public.schools where lower(btrim(email))=v_email) then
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

  -- The unique(pass_id, school_id) constraint prevents reuse by the same school;
  -- the locked pass row safely tracks use across different school accounts.
  insert into public.school_plan_comp_redemptions(pass_id,school_id,plan_code,granted_amount,granted_until)
  values (v_pass.id,v_school_id,p_plan_code,p_plan_amount,v_until);
  update public.school_plan_comp_passes set redeemed_count=redeemed_count+1 where id=v_pass.id;
  return jsonb_build_object('school_id',v_school_id,'principal_user_id',v_user_id,'subscription_ends_at',v_until,'payment_status','complimentary');
end;
$$;
revoke all on function public.redeem_school_plan_comp_pass(text,jsonb,jsonb,text[],text,text,integer,integer) from public,anon,authenticated;
grant execute on function public.redeem_school_plan_comp_pass(text,jsonb,jsonb,text[],text,text,integer,integer) to service_role;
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
    when 'students_150' then 150
    when 'students_400' then 400
    when 'students_600' then 600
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

  -- Match the current annual plan amounts used by the upgrade page and API.
  v_amount := case p_plan_code
    when 'students_100' then 3999
    when 'students_300' then 9999
    when 'students_500' then 19999
    when 'students_150' then 4719
    when 'students_400' then 11799
    when 'students_600' then 23599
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
revoke all on function public.apply_school_plan_comp_pass_to_workspace(text,text,text) from public,anon,authenticated;
grant execute on function public.apply_school_plan_comp_pass_to_workspace(text,text,text) to service_role;
create or replace function public.reserve_school_plan_coupon(
  p_code_hash text,
  p_school_id text,
  p_order_id text,
  p_plan_code text,
  p_original_amount integer,
  p_charged_amount integer
) returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  v_coupon public.school_plan_coupons%rowtype;
  v_uses integer;
begin
  if p_code_hash is null or p_school_id is null or p_order_id is null
     or p_plan_code not in ('students_100','students_300','students_500','students_150','students_400','students_600')
     or p_original_amount < 1 or p_charged_amount <> round(p_original_amount * 0.5)::integer then
    return jsonb_build_object('ok', false, 'reason', 'invalid');
  end if;

  select * into v_coupon from public.school_plan_coupons
    where code_hash = p_code_hash for update;
  if not found or not v_coupon.is_active or (v_coupon.expires_at is not null and v_coupon.expires_at <= now()) then
    return jsonb_build_object('ok', false, 'reason', 'unavailable');
  end if;
  if not (p_plan_code = any(v_coupon.eligible_plan_codes)) then
    return jsonb_build_object('ok', false, 'reason', 'plan');
  end if;

  select count(*) into v_uses from public.school_plan_coupon_redemptions
    where coupon_id = v_coupon.id and (
      status = 'redeemed' or (status = 'reserved' and reservation_expires_at > now())
    );
  if v_uses >= v_coupon.max_redemptions then
    return jsonb_build_object('ok', false, 'reason', 'used');
  end if;

  insert into public.school_plan_coupon_redemptions
    (coupon_id, school_id, order_id, plan_code, original_amount, charged_amount)
  values (v_coupon.id, p_school_id, p_order_id, p_plan_code, p_original_amount, p_charged_amount)
  on conflict (order_id) do nothing;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'order');
  end if;
  return jsonb_build_object('ok', true, 'discount_percent', 50);
end;
$$;
revoke all on function public.reserve_school_plan_coupon(text,text,text,text,integer,integer) from public,anon,authenticated;
grant execute on function public.reserve_school_plan_coupon(text,text,text,text,integer,integer) to service_role;
