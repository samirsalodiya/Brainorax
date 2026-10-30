create table if not exists public.school_partner_requests (
  id uuid primary key default gen_random_uuid(),
  institution_name text not null,
  contact_name text not null,
  email text not null,
  phone text not null,
  institution_type text not null check (institution_type in ('school', 'college', 'university')),
  requested_categories text[] not null default '{}',
  expected_students integer not null default 0 check (expected_students between 1 and 100000),
  plan_code text not null default 'students_100' check (plan_code in ('students_100', 'students_300', 'students_500', 'custom')),
  plan_amount integer check (plan_amount is null or plan_amount > 0),
  message text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_at timestamptz,
  -- schools.id is text in the existing Brainorax schema.
  created_school_id text references public.schools(id) on delete set null,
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
  add column if not exists password_salt text,
  add column if not exists plan_code text not null default 'legacy',
  add column if not exists plan_amount integer,
  add column if not exists payment_status text not null default 'legacy' check (payment_status in ('pending', 'paid', 'legacy')),
  add column if not exists payment_reference text,
  add column if not exists subscription_started_at timestamptz,
  add column if not exists subscription_ends_at timestamptz;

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
