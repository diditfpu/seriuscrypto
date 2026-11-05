alter table public.articles
  add column if not exists views_count bigint not null default 0;

create or replace function public.increment_article_view(article_id uuid)
returns bigint
language sql
security definer
set search_path = public
as $$
  update public.articles
  set views_count = views_count + 1
  where id = article_id and status = 'published'
  returning views_count;
$$;

grant execute on function public.increment_article_view(uuid) to anon, authenticated;
