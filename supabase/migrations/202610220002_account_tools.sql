-- Account tools: personalized action plans, reminder preferences, and support requests.
-- Run this in the Supabase SQL editor (Production) before deploying the app update.

create table if not exists public.user_action_plan (
  id text primary key default gen_random_uuid()::text,
  user_id text not null references public.users(id) on delete cascade,
  assessment_id text not null references public.assessments(id) on delete cascade,
  action_key text not null,
  title text not null,
  explanation text not null default '',
  completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, assessment_id, action_key)
);

create index if not exists user_action_plan_user_idx
  on public.user_action_plan (user_id, created_at desc);

create table if not exists public.user_preferences (
  user_id text primary key references public.users(id) on delete cascade,
  dashboard_reminders boolean not null default true,
  email_reminders boolean not null default false,
  whatsapp_reminders boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.support_requests (
  id text primary key default gen_random_uuid()::text,
  user_id text references public.users(id) on delete set null,
  ticket_code text not null unique,
  category text not null default 'general',
  subject text not null,
  message text not null,
  status text not null default 'open'
    check (status in ('open', 'in_progress', 'resolved', 'closed')),
  response text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists support_requests_user_idx
  on public.support_requests (user_id, created_at desc);

-- All access goes through authenticated server routes using the service role key.
-- Keep these tables unavailable to browser clients.
alter table public.user_action_plan enable row level security;
alter table public.user_preferences enable row level security;
alter table public.support_requests enable row level security;

alter table public.users
  add column if not exists marketing_consent boolean not null default false,
  add column if not exists marketing_consent_at timestamptz,
  add column if not exists marketing_consent_version text,
  add column if not exists partner_sharing_consent boolean not null default false,
  add column if not exists partner_sharing_consent_at timestamptz,
  add column if not exists partner_sharing_consent_version text;
