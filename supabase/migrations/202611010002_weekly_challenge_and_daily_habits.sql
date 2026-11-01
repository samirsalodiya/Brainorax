-- Sunday Brain Challenge results and private daily habit check-ins.
-- Access is through authenticated server routes using the service key.

create table if not exists public.weekly_challenge_results (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.users(id) on delete cascade,
  week_key date not null,
  score smallint not null check (score between 0 and 20),
  total_questions smallint not null default 20 check (total_questions = 20),
  answers jsonb not null default '{}'::jsonb,
  completed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint weekly_challenge_results_user_week_unique unique (user_id, week_key)
);

create index if not exists weekly_challenge_results_user_completed_idx
  on public.weekly_challenge_results (user_id, completed_at desc);

create table if not exists public.daily_habit_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.users(id) on delete cascade,
  checkin_date date not null,
  habits jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint daily_habit_checkins_user_date_unique unique (user_id, checkin_date),
  constraint daily_habit_checkins_five_habits check (
    habits ?& array['reading', 'learning', 'movement', 'social_media', 'daily_plan']
  )
);

create index if not exists daily_habit_checkins_user_date_idx
  on public.daily_habit_checkins (user_id, checkin_date desc);

alter table public.weekly_challenge_results enable row level security;
alter table public.daily_habit_checkins enable row level security;
revoke all on public.weekly_challenge_results from anon, authenticated;
revoke all on public.daily_habit_checkins from anon, authenticated;

