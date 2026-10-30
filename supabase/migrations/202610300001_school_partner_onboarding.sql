create table if not exists public.school_partner_requests (
  id uuid primary key default gen_random_uuid(),
  institution_name text not null,
  contact_name text not null,
  email text not null,
  phone text not null,
  institution_type text not null check (institution_type in ('school', 'college', 'university')),
  requested_categories text[] not null default '{}',
  expected_students integer not null default 0 check (expected_students between 1 and 100000),
  message text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_at timestamptz,
  created_school_id uuid references public.schools(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists school_partner_requests_status_created_idx
  on public.school_partner_requests (status, created_at desc);

alter table public.schools
  add column if not exists institution_type text not null default 'school',
  add column if not exists enabled_categories text[] not null default array['Class 9–10', 'Class 11–12'],
  add column if not exists seat_limit integer,
  add column if not exists status text not null default 'active' check (status in ('active', 'paused')),
  add column if not exists tenant_slug text,
  add column if not exists password_hash text,
  add column if not exists password_salt text;

alter table public.schools alter column password drop not null;

alter table public.users
  add column if not exists pin_hash text,
  add column if not exists pin_salt text;

create unique index if not exists schools_tenant_slug_unique_idx
  on public.schools (tenant_slug) where tenant_slug is not null;

create unique index if not exists school_partner_requests_pending_email_unique_idx
  on public.school_partner_requests (lower(email)) where status = 'pending';

alter table public.school_partner_requests enable row level security;
revoke all on public.school_partner_requests from anon, authenticated;
