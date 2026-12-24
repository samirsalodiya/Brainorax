-- Partner-specific, single-use complimentary two-month license passes.
create table if not exists public.partner_complimentary_passes (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners(id) on delete cascade,
  code_hash text not null unique check (code_hash ~ '^[a-f0-9]{64}$'),
  is_active boolean not null default true,
  expires_at timestamptz not null,
  created_by text not null,
  created_at timestamptz not null default now(),
  redeemed_at timestamptz,
  redeemed_by uuid references public.partners(id) on delete set null,
  constraint partner_complimentary_pass_redemption_pair check ((redeemed_at is null) = (redeemed_by is null))
);

create index if not exists partner_complimentary_passes_partner_idx
  on public.partner_complimentary_passes (partner_id, created_at desc);

alter table public.partner_complimentary_passes enable row level security;
revoke all on public.partner_complimentary_passes from public, anon, authenticated;
grant select, insert, update on public.partner_complimentary_passes to service_role;

create or replace function public.partner_redeem_complimentary_pass(p_partner_id uuid, p_code_hash text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_pass public.partner_complimentary_passes%rowtype;
  v_partner public.partners%rowtype;
  v_start timestamptz;
  v_expiry timestamptz;
begin
  select * into v_pass
  from public.partner_complimentary_passes
  where code_hash = lower(p_code_hash)
  for update;

  if not found then raise exception using errcode = 'P0001', message = 'PARTNER_PASS_INVALID'; end if;
  if not v_pass.is_active then raise exception using errcode = 'P0001', message = 'PARTNER_PASS_INACTIVE'; end if;
  if v_pass.expires_at <= now() then raise exception using errcode = 'P0001', message = 'PARTNER_PASS_EXPIRED'; end if;
  if v_pass.redeemed_at is not null then raise exception using errcode = 'P0001', message = 'PARTNER_PASS_USED'; end if;
  if v_pass.partner_id <> p_partner_id then raise exception using errcode = 'P0001', message = 'PARTNER_PASS_WRONG_ACCOUNT'; end if;

  select * into v_partner from public.partners where id = p_partner_id for update;
  if not found then raise exception using errcode = 'P0001', message = 'PARTNER_NOT_FOUND'; end if;
  if v_partner.status = 'blocked' then raise exception using errcode = 'P0001', message = 'PARTNER_BLOCKED'; end if;
  if v_partner.plan_code not in ('demo', 'license_2m')
    and v_partner.plan_expires_at is not null and v_partner.plan_expires_at > now() then
    raise exception using errcode = 'P0001', message = 'PARTNER_PLAN_ALREADY_ACTIVE';
  end if;

  v_start := case
    when v_partner.plan_code = 'license_2m' and v_partner.plan_expires_at > now() then v_partner.plan_expires_at
    else now()
  end;
  v_expiry := v_start + interval '2 months';

  update public.partners set
    plan_code = 'license_2m',
    seats_total = 2147483647,
    max_schools = 2147483647,
    plan_started_at = case
      when v_partner.plan_code = 'license_2m' and v_partner.plan_expires_at > now() then v_partner.plan_started_at
      else now()
    end,
    plan_expires_at = v_expiry,
    status = 'active'
  where id = p_partner_id;

  update public.partner_complimentary_passes
  set redeemed_at = now(), redeemed_by = p_partner_id
  where id = v_pass.id;

  return jsonb_build_object('ok', true, 'planCode', 'license_2m', 'expiresAt', v_expiry);
end;
$$;

revoke all on function public.partner_redeem_complimentary_pass(uuid, text) from public, anon, authenticated;
grant execute on function public.partner_redeem_complimentary_pass(uuid, text) to service_role;
