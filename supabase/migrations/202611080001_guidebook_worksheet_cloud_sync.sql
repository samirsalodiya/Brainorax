-- Private, account-owned guidebook worksheets, scoped to the learner's assessment.
create table if not exists public.user_guidebook_worksheets (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.users(id) on delete cascade,
  assessment_id text not null references public.assessments(id) on delete cascade,
  worksheet_kind text not null check (worksheet_kind in ('action-plan', 'compare-options', 'conversation')),
  worksheet_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint user_guidebook_worksheets_owner_assessment_kind_unique unique(user_id, assessment_id, worksheet_kind)
);

create index if not exists user_guidebook_worksheets_user_assessment_idx
  on public.user_guidebook_worksheets(user_id, assessment_id);

alter table public.user_guidebook_worksheets enable row level security;
revoke all on public.user_guidebook_worksheets from public, anon, authenticated;
grant select, insert, update, delete on public.user_guidebook_worksheets to service_role;

comment on table public.user_guidebook_worksheets is
  'Private learner planning worksheets. The app API checks that each assessment belongs to the signed-in user; school staff do not receive worksheet access.';
