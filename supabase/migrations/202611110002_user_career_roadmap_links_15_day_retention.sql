-- Keep only a small account-owned roadmap record. The PDF itself is generated
-- again on demand and is never uploaded to Supabase Storage.
create table if not exists public.user_career_roadmap_links (
  user_id text not null references public.users(id) on delete cascade,
  assessment_id text not null references public.assessments(id) on delete cascade,
  category_id text not null,
  category_name text not null,
  saved_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '15 days'),
  constraint user_career_roadmap_links_category_id_format check (category_id ~ '^[A-Za-z0-9_-]{1,80}$'),
  constraint user_career_roadmap_links_owner_assessment_category_unique unique (user_id, assessment_id, category_id)
);

create index if not exists user_career_roadmap_links_expiry_idx
  on public.user_career_roadmap_links (expires_at);

create index if not exists user_career_roadmap_links_owner_saved_idx
  on public.user_career_roadmap_links (user_id, saved_at desc);

alter table public.user_career_roadmap_links enable row level security;
revoke all on public.user_career_roadmap_links from public, anon, authenticated;
grant select, insert, update, delete on public.user_career_roadmap_links to service_role;

comment on table public.user_career_roadmap_links is
  'Metadata-only pointers to regenerate a learner career roadmap PDF. Links expire after 15 days; PDF bytes are not stored.';

-- Physical cleanup runs hourly. The API also hides expired links immediately.
create extension if not exists pg_cron with schema pg_catalog;

do $$
declare v_job_id bigint;
begin
  select jobid into v_job_id from cron.job where jobname = 'brainorax-expire-roadmap-links';
  if v_job_id is not null then perform cron.unschedule(v_job_id); end if;
  perform cron.schedule(
    'brainorax-expire-roadmap-links',
    '0 * * * *',
    $job$ delete from public.user_career_roadmap_links where expires_at <= now(); $job$
  );
end;
$$;
