-- Versioned Sunday challenge content and in-app publish notifications.
-- All access is through authenticated server routes using the Supabase service key.

create table if not exists public.weekly_challenge_editions (
  week_key date primary key,
  draft_questions jsonb not null,
  draft_answer_key jsonb not null,
  published_questions jsonb,
  published_answer_key jsonb,
  published_version integer not null default 0 check (published_version >= 0),
  published_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.weekly_challenge_results
  add column if not exists challenge_version integer,
  add column if not exists questions_snapshot jsonb,
  add column if not exists answer_key_snapshot jsonb;

create table if not exists public.weekly_challenge_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.users(id) on delete cascade,
  week_key date not null,
  version integer not null,
  title text not null,
  message text not null,
  href text not null default '/weekly-challenge',
  user_read_at timestamptz,
  created_at timestamptz not null default now(),
  constraint weekly_challenge_notifications_user_edition_unique unique (user_id, week_key, version)
);

create index if not exists weekly_challenge_notifications_user_created_idx
  on public.weekly_challenge_notifications (user_id, created_at desc);

alter table public.weekly_challenge_editions enable row level security;
alter table public.weekly_challenge_notifications enable row level security;
revoke all on public.weekly_challenge_editions from anon, authenticated;
revoke all on public.weekly_challenge_notifications from anon, authenticated;
