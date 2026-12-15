-- Restore support ticket storage after manual deletion. Safe to run more than once.
create table if not exists public.support_requests (
  id text primary key default gen_random_uuid()::text,
  user_id text,
  school_id text,
  partner_id uuid,
  ticket_code text,
  category text not null default 'general',
  subject text not null default 'Support request',
  message text not null default '',
  status text not null default 'open',
  response text,
  user_read_at timestamptz,
  school_read_at timestamptz,
  partner_read_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.support_requests add column if not exists user_id text;
alter table public.support_requests add column if not exists school_id text;
alter table public.support_requests add column if not exists partner_id uuid;
alter table public.support_requests add column if not exists ticket_code text;
alter table public.support_requests add column if not exists category text not null default 'general';
alter table public.support_requests add column if not exists subject text not null default 'Support request';
alter table public.support_requests add column if not exists message text not null default '';
alter table public.support_requests add column if not exists status text not null default 'open';
alter table public.support_requests add column if not exists response text;
alter table public.support_requests add column if not exists user_read_at timestamptz;
alter table public.support_requests add column if not exists school_read_at timestamptz;
alter table public.support_requests add column if not exists partner_read_at timestamptz;
alter table public.support_requests add column if not exists created_at timestamptz not null default now();
alter table public.support_requests add column if not exists updated_at timestamptz not null default now();

update public.support_requests set ticket_code = 'BRX-RESTORED-' || replace(id, '-', '') where ticket_code is null;
update public.support_requests r set school_id = u.school_id from public.users u where r.user_id = u.id and r.school_id is null and u.role = 'student';
update public.support_requests r set partner_id = s.partner_id from public.schools s where r.school_id = s.id and r.partner_id is null and s.partner_id is not null;

alter table public.support_requests alter column ticket_code set not null;
create unique index if not exists support_requests_ticket_code_uidx on public.support_requests(ticket_code);
create index if not exists support_requests_user_idx on public.support_requests(user_id, created_at desc);
create index if not exists support_requests_school_idx on public.support_requests(school_id, created_at desc);
create index if not exists support_requests_partner_idx on public.support_requests(partner_id, created_at desc);
create index if not exists support_requests_user_unread_replies_idx on public.support_requests(user_id, updated_at desc) where response is not null and user_read_at is null;
create index if not exists support_requests_school_unread_replies_idx on public.support_requests(school_id, updated_at desc) where response is not null and school_read_at is null;
create index if not exists support_requests_partner_unread_replies_idx on public.support_requests(partner_id, updated_at desc) where response is not null and partner_read_at is null;

alter table public.support_requests enable row level security;
revoke all on public.support_requests from public, anon, authenticated;
grant select, insert, update, delete on public.support_requests to service_role;


