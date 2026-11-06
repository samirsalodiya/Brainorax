-- Per-institution learner access policy and school-owned Razorpay checkout.
-- Gateway secrets are encrypted by the application before they are stored.
create table if not exists public.school_billing_settings (
  school_id text primary key references public.schools(id) on delete cascade,
  student_access_mode text not null default 'free' check (student_access_mode in ('free','paid')),
  student_fee_paise integer not null default 0 check (student_fee_paise between 0 and 100000000),
  gateway_provider text not null default 'razorpay' check (gateway_provider in ('razorpay')),
  gateway_key_id text,
  gateway_secret_encrypted text,
  updated_at timestamptz not null default now(),
  constraint school_paid_access_fee_check check (
    (student_access_mode = 'free' and student_fee_paise = 0)
    or (student_access_mode = 'paid' and student_fee_paise > 0)
  )
);

create table if not exists public.school_student_access_payments (
  id uuid primary key default gen_random_uuid(),
  school_id text not null references public.schools(id) on delete cascade,
  student_user_id text not null references public.users(id) on delete cascade,
  order_id text not null unique,
  payment_id text unique,
  amount_paise integer not null check (amount_paise > 0),
  status text not null default 'pending' check (status in ('pending','paid','failed')),
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  unique (school_id, student_user_id, order_id)
);

create index if not exists school_student_access_paid_idx
  on public.school_student_access_payments (school_id, student_user_id, status);

alter table public.school_billing_settings enable row level security;
alter table public.school_student_access_payments enable row level security;
revoke all on public.school_billing_settings, public.school_student_access_payments from public, anon, authenticated;
grant select, insert, update, delete on public.school_billing_settings, public.school_student_access_payments to service_role;

-- Complimentary institution grants receive the same branding entitlement as paid plans.
alter table public.schools add column if not exists logo_url text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('school-branding', 'school-branding', true, 2097152, array['image/webp']::text[])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;
