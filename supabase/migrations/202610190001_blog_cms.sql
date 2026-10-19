create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  meta_title text not null default '',
  meta_description text not null default '',
  cover_image text not null default '',
  cover_alt text not null default '',
  body_markdown text not null default '',
  category text not null default 'Stream Selection',
  author_name text not null default 'Brainorax Editorial Team',
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'published')),
  scheduled_at timestamptz,
  published_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint blog_posts_schedule_required check (status <> 'scheduled' or scheduled_at is not null)
);

create index if not exists blog_posts_publication_idx
  on public.blog_posts (status, scheduled_at, published_at)
  where deleted_at is null;

create table if not exists public.blog_comments (
  id uuid primary key default gen_random_uuid(),
  post_slug text not null,
  user_id text not null,
  display_name text not null default 'Student',
  body text not null check (char_length(body) between 3 and 1500),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  moderated_at timestamptz
);

create index if not exists blog_comments_public_idx
  on public.blog_comments (post_slug, status, created_at desc);
create index if not exists blog_comments_user_recent_idx
  on public.blog_comments (user_id, created_at desc);

alter table public.blog_posts enable row level security;
alter table public.blog_comments enable row level security;

revoke all on public.blog_posts from anon, authenticated;
revoke all on public.blog_comments from anon, authenticated;
grant all on public.blog_posts to service_role;
grant all on public.blog_comments to service_role;
