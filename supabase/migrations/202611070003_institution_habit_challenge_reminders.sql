-- Private, per-user in-app reminders for daily Habit Tracker check-ins.
-- The signed-in notification route creates at most one reminder per user and IST date.
create table if not exists public.habit_reminder_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.users(id) on delete cascade,
  reminder_date date not null,
  user_read_at timestamptz,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  constraint habit_reminder_notifications_user_date_unique unique (user_id, reminder_date)
);

create index if not exists habit_reminder_notifications_user_pending_idx
  on public.habit_reminder_notifications (user_id, reminder_date desc)
  where resolved_at is null;

alter table public.habit_reminder_notifications enable row level security;
revoke all on public.habit_reminder_notifications from public, anon, authenticated;
grant select, insert, update, delete on public.habit_reminder_notifications to service_role;

comment on table public.habit_reminder_notifications is
  'Private in-app Habit Tracker reminders; generated after 24 hours without a check-in and visible only to the matching account.';
