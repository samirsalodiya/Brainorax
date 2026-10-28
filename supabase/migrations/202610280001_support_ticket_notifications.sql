-- Adds persistent unread state for replies shown in the user's dashboard bell.
alter table public.support_requests
  add column if not exists user_read_at timestamptz;

create index if not exists support_requests_user_unread_replies_idx
  on public.support_requests (user_id, updated_at desc)
  where response is not null and user_read_at is null;
