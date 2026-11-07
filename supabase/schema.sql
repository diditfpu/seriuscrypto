create type public.article_status as enum ('draft', 'published', 'scheduled', 'archived');
create type public.user_role as enum ('admin', 'editor');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role public.user_role not null default 'editor',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  short_slug text unique,
  excerpt text not null default '',
  content text not null default '',
  cover_image_url text,
  category text not null default 'Market',
  tags text[] not null default '{}',
  status public.article_status not null default 'draft',
  seo_title text,
  seo_description text,
  published_at timestamptz,
  scheduled_at timestamptz,
  views_count bigint not null default 0,
  author_id uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint published_article_requires_date check (status <> 'published' or published_at is not null),
  constraint scheduled_article_requires_date check (status <> 'scheduled' or scheduled_at is not null)
);

create table public.popup_settings (
  id boolean primary key default true check (id),
  is_active boolean not null default false,
  headline text not null default '',
  image_url text,
  target_url text,
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);

insert into public.popup_settings (id)
values (true)
on conflict (id) do nothing;

create index articles_status_published_at_idx on public.articles(status, published_at desc);
create index articles_category_idx on public.articles(category);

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

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role in ('admin', 'editor')
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

alter table public.profiles enable row level security;
alter table public.articles enable row level security;
alter table public.popup_settings enable row level security;

create policy "Public can read published articles"
  on public.articles for select
  using (status = 'published');

create policy "Staff can read all articles"
  on public.articles for select
  using (public.is_staff());

create policy "Staff can create articles"
  on public.articles for insert
  with check (public.is_staff() and author_id = (select auth.uid()));

create policy "Staff can update articles"
  on public.articles for update
  using (public.is_staff())
  with check (public.is_staff());

create policy "Admins can delete articles"
  on public.articles for delete
  using (public.is_admin());

create policy "Public can read active popup"
  on public.popup_settings for select
  using (is_active = true);

create policy "Staff can read popup settings"
  on public.popup_settings for select
  using (public.is_staff());

create policy "Staff can manage popup settings"
  on public.popup_settings for update
  using (public.is_staff())
  with check (public.is_staff());

create policy "Users can read their own profile"
  on public.profiles for select
  using (id = (select auth.uid()) or public.is_admin());

create policy "Admins can manage profiles"
  on public.profiles for all
  using (public.is_admin())
  with check (public.is_admin());

insert into storage.buckets (id, name, public)
values ('article-covers', 'article-covers', true)
on conflict (id) do nothing;

update storage.buckets
set file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/avif']::text[]
where id = 'article-covers';

create policy "Public can view article covers"
  on storage.objects for select
  using (bucket_id = 'article-covers');

create policy "Staff can upload article covers"
  on storage.objects for insert
  with check (bucket_id = 'article-covers' and public.is_staff());

create policy "Staff can update article covers"
  on storage.objects for update
  using (bucket_id = 'article-covers' and public.is_staff());

create policy "Admins can delete article covers"
  on storage.objects for delete
  using (bucket_id = 'article-covers' and public.is_admin());
