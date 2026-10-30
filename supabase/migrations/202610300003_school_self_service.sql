-- Self-service institutional checkout and secure teacher/student invitation links.

alter table public.schools
  add column if not exists payment_order_id text;

alter table public.users
  add column if not exists login_password_hash text,
  add column if not exists login_password_salt text;

create table if not exists public.school_invites (
  id uuid primary key default gen_random_uuid(),
  school_id text not null references public.schools(id) on delete cascade,
  created_by text references public.users(id) on delete set null,
  role text not null check (role in ('teacher', 'student')),
  default_category text not null,
  token_hash text not null unique,
  max_uses integer not null default 1 check (max_uses between 1 and 10000),
  used_count integer not null default 0 check (used_count between 0 and max_uses),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists school_invites_school_created_idx
  on public.school_invites (school_id, created_at desc);

alter table public.school_invites enable row level security;
revoke all on public.school_invites from anon, authenticated;
