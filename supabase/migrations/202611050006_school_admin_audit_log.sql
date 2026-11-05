-- Auditable history for privileged institution workspace operations.
create table if not exists public.school_admin_audit_logs (
  id bigint generated always as identity primary key,
  actor_user_id text,
  actor_email text,
  action text not null,
  school_id text,
  school_name text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists school_admin_audit_logs_created_idx
  on public.school_admin_audit_logs (created_at desc);
create index if not exists school_admin_audit_logs_school_created_idx
  on public.school_admin_audit_logs (school_id, created_at desc);

alter table public.school_admin_audit_logs enable row level security;
revoke all on public.school_admin_audit_logs from public, anon, authenticated;
grant select, insert on public.school_admin_audit_logs to service_role;

notify pgrst, 'reload schema';
