-- Track school-principal reads separately from the student's support reply reads.
alter table public.support_requests
  add column if not exists school_read_at timestamptz;

create index if not exists support_requests_school_unread_idx
  on public.support_requests (user_id, updated_at desc)
  where school_read_at is null;
