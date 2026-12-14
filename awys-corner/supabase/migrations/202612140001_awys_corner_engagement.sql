-- Awy's Corner 2.0: reader engagement and analytics
-- Run in Supabase SQL Editor. Existing subscribers are preserved.

create extension if not exists pgcrypto;

create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  name text,
  created_at timestamptz not null default now()
);
alter table public.subscribers add column if not exists name text;
alter table public.subscribers add column if not exists created_at timestamptz not null default now();
alter table public.subscribers add column if not exists unsubscribed_at timestamptz;
create unique index if not exists subscribers_email_unique on public.subscribers (email);
create unique index if not exists subscribers_email_lower_unique on public.subscribers (lower(email));

create table if not exists public.article_likes (
  id uuid primary key default gen_random_uuid(),
  article_slug text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(article_slug,user_id)
);

create table if not exists public.article_comments (
  id uuid primary key default gen_random_uuid(),
  article_slug text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  author text,
  body text not null check (char_length(body) between 1 and 3000),
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.article_views (
  id uuid primary key default gen_random_uuid(),
  article_slug text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.publication_notifications (
  post_id text primary key,
  sent_at timestamptz not null default now()
);

create index if not exists article_likes_slug_idx on public.article_likes(article_slug);
create index if not exists article_likes_created_idx on public.article_likes(created_at);
create index if not exists article_comments_slug_created_idx on public.article_comments(article_slug,created_at desc);
create index if not exists article_comments_created_idx on public.article_comments(created_at);
create index if not exists article_views_created_idx on public.article_views(created_at);
create index if not exists subscribers_created_idx on public.subscribers(created_at);

alter table public.article_likes enable row level security;
alter table public.article_comments enable row level security;
alter table public.article_views enable row level security;
alter table public.subscribers enable row level security;
alter table public.publication_notifications enable row level security;

-- Public readers can see aggregate likes and only visible comments.
drop policy if exists "Anyone can read article likes" on public.article_likes;
create policy "Anyone can read article likes" on public.article_likes for select to anon, authenticated using (true);
drop policy if exists "Users can add their own likes" on public.article_likes;
create policy "Users can add their own likes" on public.article_likes for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users can remove their own likes" on public.article_likes;
create policy "Users can remove their own likes" on public.article_likes for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "Anyone can read visible comments" on public.article_comments;
create policy "Anyone can read visible comments" on public.article_comments for select to anon, authenticated using (is_visible = true);
drop policy if exists "Signed-in readers can comment as themselves" on public.article_comments;
create policy "Signed-in readers can comment as themselves" on public.article_comments for insert to authenticated with check (auth.uid() = user_id);
-- Moderation and deletion are performed only by the server using the service-role key.

-- No direct browser access to subscriber records, raw views, or notification logs.
revoke all on public.subscribers from anon, authenticated;
revoke all on public.article_views from anon, authenticated;
revoke all on public.publication_notifications from anon, authenticated;
grant select on public.article_likes to anon, authenticated;
grant insert,delete on public.article_likes to authenticated;
grant select on public.article_comments to anon, authenticated;
grant insert on public.article_comments to authenticated;
