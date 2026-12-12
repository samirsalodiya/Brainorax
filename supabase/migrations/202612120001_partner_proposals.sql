create table if not exists public.partner_proposals (
  id uuid primary key default gen_random_uuid(),
  proposal_code text not null unique,
  access_token_hash text not null unique,
  access_token_encrypted text not null,
  status text not null default 'sent' check (status in ('sent', 'viewed', 'signed', 'expired')),
  partner_name text not null,
  company text not null,
  email text not null,
  phone text not null,
  proposal_data jsonb not null,
  expires_at timestamptz not null,
  created_by text,
  created_at timestamptz not null default now(),
  viewed_at timestamptz,
  signed_at timestamptz,
  signer_full_name text,
  signer_email text,
  signature_text text,
  accepted_terms boolean not null default false,
  signed_user_agent text,
  constraint partner_proposals_signature_complete check (
    (status <> 'signed') or (
      signed_at is not null and signer_full_name is not null and
      signer_email is not null and signature_text is not null and accepted_terms
    )
  )
);

-- users.id is text in Brainorax. Normalize this if an earlier manual run
-- created the proposal table before failing on the incompatible FK type.
alter table public.partner_proposals
  drop constraint if exists partner_proposals_created_by_fkey;
alter table public.partner_proposals
  alter column created_by type text using created_by::text;
alter table public.partner_proposals
  add constraint partner_proposals_created_by_fkey
  foreign key (created_by) references public.users(id) on delete set null;

create index if not exists partner_proposals_created_idx
  on public.partner_proposals (created_at desc);
create index if not exists partner_proposals_status_expiry_idx
  on public.partner_proposals (status, expires_at);

alter table public.partner_proposals enable row level security;
revoke all on public.partner_proposals from public, anon, authenticated;
grant select, insert, update, delete on public.partner_proposals to service_role;

notify pgrst, 'reload schema';
