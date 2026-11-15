-- Partner → School invite links.
-- Schools registering via a link start as a 48-hour demo. Demo schools do NOT
-- consume partner school slots or seats; only partner_activate_school (after
-- payment) does.

create table if not exists public.partner_school_invites (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners(id) on delete cascade,
  token_hash text not null unique,
  token_encrypted text not null,
  max_uses integer not null check (max_uses > 0),
  used_count integer not null default 0,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists partner_school_invites_partner_idx on public.partner_school_invites(partner_id, created_at desc);

alter table public.partner_school_invites enable row level security;

-- Atomically consume one use of an invite. Returns the partner_id or raises.
create or replace function public.partner_consume_school_invite(p_token_hash text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_partner uuid;
begin
  update public.partner_school_invites
     set used_count = used_count + 1
   where token_hash = p_token_hash
     and revoked_at is null
     and expires_at > now()
     and used_count < max_uses
  returning partner_id into v_partner;

  if v_partner is null then
    raise exception 'PARTNER_INVITE_INVALID';
  end if;
  return v_partner;
end;
$$;

-- Give back a use if school creation fails after consuming.
create or replace function public.partner_release_school_invite(p_token_hash text)
returns void
language sql
security definer
set search_path = public
as $$
  update public.partner_school_invites
     set used_count = greatest(used_count - 1, 0)
   where token_hash = p_token_hash;
$$;

revoke all on function public.partner_consume_school_invite(text) from public, anon, authenticated;
revoke all on function public.partner_release_school_invite(text) from public, anon, authenticated;
