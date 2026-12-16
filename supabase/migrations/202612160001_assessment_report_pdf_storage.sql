-- Store one private PDF for each completed assessment and selected report language.
create table if not exists public.assessment_report_pdfs (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.users(id) on delete cascade,
  assessment_id text not null references public.assessments(id) on delete cascade,
  language text not null default 'en' check (language ~ '^[a-z-]{2,12}$'),
  filename text not null,
  storage_path text not null unique,
  created_at timestamptz not null default now(),
  constraint assessment_report_pdfs_assessment_language_unique unique (assessment_id, language),
  constraint assessment_report_pdfs_filename_pdf check (filename ~* '\.pdf$')
);
create index if not exists assessment_report_pdfs_user_idx on public.assessment_report_pdfs(user_id, created_at desc);
alter table public.assessment_report_pdfs enable row level security;
revoke all on public.assessment_report_pdfs from public, anon, authenticated;
grant select, insert, update, delete on public.assessment_report_pdfs to service_role;
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('assessment-report-pdfs','assessment-report-pdfs',false,20971520,array['application/pdf'])
on conflict (id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
