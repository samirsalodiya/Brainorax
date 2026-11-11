-- Store generated career roadmap PDFs against the signed-in account so they
-- remain available across browsers and private sessions until the user deletes them.

create table if not exists public.user_career_roadmap_pdfs (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.users(id) on delete cascade,
  category_id text not null,
  category_name text not null,
  filename text not null,
  storage_path text not null unique,
  created_at timestamptz not null default now(),
  constraint user_career_roadmap_pdfs_category_id_format check (category_id ~ '^[A-Za-z0-9_-]{1,80}$'),
  constraint user_career_roadmap_pdfs_filename_pdf check (filename ~* '\.pdf$'),
  constraint user_career_roadmap_pdfs_user_category_unique unique (user_id, category_id)
);

create index if not exists user_career_roadmap_pdfs_user_created_idx
  on public.user_career_roadmap_pdfs (user_id, created_at desc);

alter table public.user_career_roadmap_pdfs enable row level security;
revoke all on public.user_career_roadmap_pdfs from public, anon, authenticated;
grant select, insert, update, delete on public.user_career_roadmap_pdfs to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('user-career-roadmaps', 'user-career-roadmaps', false, 8388608, array['application/pdf'])
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;
