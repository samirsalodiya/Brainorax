create table if not exists public.user_monthly_personal_reports (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.users(id) on delete cascade,
  track text not null check (track in ('class_9_10', 'class_11_12', 'after_graduate')),
  month_key text not null check (month_key ~ '^[a-z0-9-]{1,32}$'),
  month_label text not null check (char_length(month_label) between 1 and 100),
  language text not null check (language in ('English', 'Hindi', 'Hinglish')),
  completed_days integer not null default 0 check (completed_days between 0 and 30),
  student_name text not null,
  school_name text,
  class_grade text,
  progress jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, track, month_key)
);

create index if not exists user_monthly_personal_reports_user_updated_idx
  on public.user_monthly_personal_reports (user_id, updated_at desc);

alter table public.user_monthly_personal_reports enable row level security;
revoke all on public.user_monthly_personal_reports from anon, authenticated;
grant all on public.user_monthly_personal_reports to service_role;
