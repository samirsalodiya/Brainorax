create table if not exists public.daily_growth_task_checkins (
  user_id text not null references public.users(id) on delete cascade,
  checkin_date date not null,
  task_id text not null,
  status text not null check (status in ('done', 'partial', 'not_today')),
  reflection text not null default '' check (char_length(reflection) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, checkin_date)
);

create index if not exists daily_growth_task_checkins_date_idx
  on public.daily_growth_task_checkins (checkin_date desc);

alter table public.daily_growth_task_checkins enable row level security;
revoke all on public.daily_growth_task_checkins from anon, authenticated;
