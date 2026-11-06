-- Run this migration on an existing Supabase project.
alter table public.articles
  add column if not exists short_slug text;

create unique index if not exists articles_short_slug_unique_idx
  on public.articles (short_slug)
  where short_slug is not null;
