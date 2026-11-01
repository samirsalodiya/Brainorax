-- Referral reward reduced from ₹19 to ₹9; add campaign discount coupon support.
alter table public.free_codes
  add column if not exists code_type text not null default 'free',
  add column if not exists discount_percent integer,
  add column if not exists is_active boolean not null default true;

alter table public.free_codes
  drop constraint if exists free_codes_code_type_check;
alter table public.free_codes
  add constraint free_codes_code_type_check check (code_type in ('free', 'discount'));
alter table public.free_codes
  drop constraint if exists free_codes_discount_percent_check;
alter table public.free_codes
  add constraint free_codes_discount_percent_check
  check (discount_percent is null or discount_percent in (40, 50));

create or replace function public.record_referral_reward(
  p_referred_user_id uuid,
  p_referral_code text,
  p_source text,
  p_upi_id text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_referrer public.users%rowtype;
  v_referred public.users%rowtype;
  v_referral public.referrals%rowtype;
  v_inserted boolean := false;
begin
  if p_source not in ('registration', 'book_purchase') then
    return jsonb_build_object('awarded', false, 'reason', 'invalid_source', 'amount', 0);
  end if;

  select * into v_referred
  from public.users
  where id = p_referred_user_id
  for update;
  if not found then
    return jsonb_build_object('awarded', false, 'reason', 'referred_user_missing', 'amount', 0);
  end if;

  select * into v_referrer
  from public.users
  where upper(btrim(referral_code)) = upper(btrim(p_referral_code))
  limit 1
  for update;
  if not found then
    return jsonb_build_object('awarded', false, 'reason', 'referrer_missing', 'amount', 0);
  end if;
  if v_referrer.id = v_referred.id then
    return jsonb_build_object('awarded', false, 'reason', 'self_referral', 'amount', 0);
  end if;
  if nullif(regexp_replace(coalesce(v_referrer.phone, ''), '[^0-9]', '', 'g'), '')
     = nullif(regexp_replace(coalesce(v_referred.phone, ''), '[^0-9]', '', 'g'), '') then
    return jsonb_build_object('awarded', false, 'reason', 'same_phone', 'amount', 0);
  end if;
  if nullif(v_referrer.device_id, '') is not null
     and v_referrer.device_id = v_referred.device_id then
    return jsonb_build_object('awarded', false, 'reason', 'same_device', 'amount', 0);
  end if;
  if nullif(v_referred.referred_by_code, '') is not null
     and upper(btrim(v_referred.referred_by_code)) <> upper(btrim(p_referral_code)) then
    return jsonb_build_object('awarded', false, 'reason', 'referral_already_claimed', 'amount', 0);
  end if;
  if p_source = 'book_purchase' and nullif(p_upi_id, '') is not null and exists (
    select 1 from public.payments p
    where p.user_id = v_referrer.id
      and lower(btrim(p.upi_id)) = lower(btrim(p_upi_id))
      and p.status = 'success'
  ) then
    return jsonb_build_object('awarded', false, 'reason', 'same_upi', 'amount', 0);
  end if;

  select * into v_referral
  from public.referrals
  where referred_user_id = p_referred_user_id
  for update;

  if found then
    if v_referral.referrer_user_id <> v_referrer.id then
      return jsonb_build_object('awarded', false, 'reason', 'referral_already_claimed', 'amount', 0);
    end if;
    if v_referral.status = 'paid' then
      return jsonb_build_object('awarded', false, 'reason', 'already_rewarded', 'amount', v_referral.amount);
    end if;
    update public.referrals
    set status = 'paid', amount = 9, source = p_source, paid_at = now()
    where id = v_referral.id;
  else
    insert into public.referrals (id, referrer_user_id, referred_user_id, status, amount, source, created_at, paid_at)
    values (gen_random_uuid(), v_referrer.id, v_referred.id, 'paid', 9, p_source, now(), now())
    on conflict (referred_user_id) do nothing;
    v_inserted := found;
    if not v_inserted then
      return jsonb_build_object('awarded', false, 'reason', 'already_rewarded', 'amount', 0);
    end if;
  end if;

  update public.users
  set referred_by_code = coalesce(nullif(referred_by_code, ''), upper(btrim(p_referral_code)))
  where id = v_referred.id;
  update public.users
  set wallet_balance = coalesce(wallet_balance, 0) + 9,
      referral_count = coalesce(referral_count, 0) + 1,
      pending_referrals = greatest(coalesce(pending_referrals, 0) - 1, 0)
  where id = v_referrer.id;

  return jsonb_build_object('awarded', true, 'reason', 'awarded', 'amount', 9);
end;
$$;

revoke all on function public.record_referral_reward(uuid, text, text, text) from public, anon, authenticated;
grant execute on function public.record_referral_reward(uuid, text, text, text) to service_role;

