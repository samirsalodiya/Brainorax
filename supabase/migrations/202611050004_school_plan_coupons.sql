-- Admin-issued 50% institution plan coupons with atomic order reservations.
-- Complimentary (100%) grants are intentionally handled as a separate flow.

create table if not exists public.school_plan_coupons (
  id uuid primary key default gen_random_uuid(),
  code_hash text not null unique,
  label text not null default 'Institution promotion',
  discount_percent integer not null default 50 check (discount_percent = 50),
  eligible_plan_codes text[] not null default array['students_100','students_300','students_500'],
  max_redemptions integer not null default 1 check (max_redemptions between 1 and 100000),
  redeemed_count integer not null default 0 check (redeemed_count between 0 and max_redemptions),
  is_active boolean not null default true,
  expires_at timestamptz,
  created_by text references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint school_plan_coupons_plan_codes_check check (
    cardinality(eligible_plan_codes) > 0 and eligible_plan_codes <@ array['students_100','students_300','students_500']::text[]
  )
);

create table if not exists public.school_plan_coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid not null references public.school_plan_coupons(id) on delete restrict,
  school_id text not null references public.schools(id) on delete restrict,
  order_id text not null unique,
  plan_code text not null check (plan_code in ('students_100','students_300','students_500')),
  original_amount integer not null check (original_amount > 0),
  charged_amount integer not null check (charged_amount > 0),
  status text not null default 'reserved' check (status in ('reserved','redeemed','released')),
  reservation_expires_at timestamptz not null default now() + interval '24 hours',
  created_at timestamptz not null default now(),
  redeemed_at timestamptz,
  unique (school_id, order_id)
);

create index if not exists school_plan_coupon_redemptions_coupon_status_idx
  on public.school_plan_coupon_redemptions (coupon_id, status, reservation_expires_at);
create index if not exists school_plan_coupon_redemptions_school_created_idx
  on public.school_plan_coupon_redemptions (school_id, created_at desc);

alter table public.school_plan_coupons enable row level security;
alter table public.school_plan_coupon_redemptions enable row level security;
revoke all on public.school_plan_coupons from anon, authenticated;
revoke all on public.school_plan_coupon_redemptions from anon, authenticated;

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
     or p_plan_code not in ('students_100','students_300','students_500')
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

create or replace function public.finalize_school_plan_coupon(
  p_school_id text,
  p_order_id text,
  p_charged_amount integer
) returns jsonb
language plpgsql security definer set search_path = public
as $$
declare
  v_redemption public.school_plan_coupon_redemptions%rowtype;
  v_coupon public.school_plan_coupons%rowtype;
begin
  select * into v_redemption from public.school_plan_coupon_redemptions
    where school_id = p_school_id and order_id = p_order_id for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'missing'); end if;
  if v_redemption.charged_amount <> p_charged_amount then
    return jsonb_build_object('ok', false, 'reason', 'amount');
  end if;
  if v_redemption.status = 'redeemed' then return jsonb_build_object('ok', true, 'already_redeemed', true); end if;
  if v_redemption.status <> 'reserved' then return jsonb_build_object('ok', false, 'reason', 'released'); end if;
  if v_redemption.reservation_expires_at <= now() then
    update public.school_plan_coupon_redemptions set status = 'released' where id = v_redemption.id;
    return jsonb_build_object('ok', false, 'reason', 'expired');
  end if;

  select * into v_coupon from public.school_plan_coupons where id = v_redemption.coupon_id for update;
  if not found or v_coupon.redeemed_count >= v_coupon.max_redemptions then
    return jsonb_build_object('ok', false, 'reason', 'limit');
  end if;
  update public.school_plan_coupon_redemptions set status = 'redeemed', redeemed_at = now() where id = v_redemption.id;
  update public.school_plan_coupons set redeemed_count = redeemed_count + 1 where id = v_coupon.id;
  return jsonb_build_object('ok', true, 'already_redeemed', false);
end;
$$;

revoke all on function public.reserve_school_plan_coupon(text,text,text,text,integer,integer) from public, anon, authenticated;
revoke all on function public.finalize_school_plan_coupon(text,text,integer) from public, anon, authenticated;
grant execute on function public.reserve_school_plan_coupon(text,text,text,text,integer,integer) to service_role;
grant execute on function public.finalize_school_plan_coupon(text,text,integer) to service_role;

notify pgrst, 'reload schema';
