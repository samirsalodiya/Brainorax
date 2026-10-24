create table if not exists public.demo_assessment_configs (
  id text primary key default 'default' check (id = 'default'),
  draft_questions jsonb not null,
  published_questions jsonb,
  updated_by text not null,
  updated_at timestamptz not null default now(),
  published_at timestamptz,
  constraint demo_assessment_draft_has_five_questions
    check (case when jsonb_typeof(draft_questions) = 'array' then jsonb_array_length(draft_questions) = 5 else false end),
  constraint demo_assessment_published_has_five_questions
    check (case when published_questions is null then true when jsonb_typeof(published_questions) = 'array' then jsonb_array_length(published_questions) = 5 else false end)
);

alter table public.demo_assessment_configs enable row level security;
revoke all on table public.demo_assessment_configs from anon, authenticated;
grant all on table public.demo_assessment_configs to service_role;
