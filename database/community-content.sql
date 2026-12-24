-- Community news, events, and homepage feedback.
-- Apply after reviewing this PR. No production schema is changed by this PR itself.

create table if not exists public.community_news (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 4 and 180),
  slug text not null unique check (char_length(btrim(slug)) between 1 and 180),
  summary text not null default '' check (char_length(summary) <= 360),
  body text not null check (char_length(btrim(body)) between 10 and 16000),
  kind text not null default 'news' check (kind in ('news', 'announcement', 'event')),
  cover_image_url text not null default '' check (char_length(cover_image_url) <= 1000),
  is_pinned boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  event_starts_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint community_news_published_time_check
    check (status <> 'published' or published_at is not null)
);

create index if not exists community_news_publication_idx
  on public.community_news (status, is_pinned desc, published_at desc);

alter table public.community_news enable row level security;

drop policy if exists "Public can read published community news" on public.community_news;
create policy "Public can read published community news"
on public.community_news for select
to anon, authenticated
using (status = 'published' and published_at is not null and published_at <= now());

drop policy if exists "Admins can read all community news" on public.community_news;
create policy "Admins can read all community news"
on public.community_news for select
to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  )
);

drop policy if exists "Admins can create community news" on public.community_news;
create policy "Admins can create community news"
on public.community_news for insert
to authenticated
with check (
  exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  )
);

drop policy if exists "Admins can update community news" on public.community_news;
create policy "Admins can update community news"
on public.community_news for update
to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  )
)
with check (
  exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  )
);

drop policy if exists "Admins can delete community news" on public.community_news;
create policy "Admins can delete community news"
on public.community_news for delete
to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  )
);

grant select on public.community_news to anon, authenticated;
grant insert, update, delete on public.community_news to authenticated;

create table if not exists public.community_feedback (
  id uuid primary key default gen_random_uuid(),
  category text not null default 'general'
    check (category in ('general', 'suggestion', 'issue', 'other')),
  message text not null check (char_length(btrim(message)) between 5 and 2000),
  status text not null default 'new' check (status in ('new', 'reviewed', 'archived')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists community_feedback_created_idx
  on public.community_feedback (created_at desc);

alter table public.community_feedback enable row level security;

drop policy if exists "Visitors can submit community feedback" on public.community_feedback;
create policy "Visitors can submit community feedback"
on public.community_feedback for insert
to anon, authenticated
with check (
  status = 'new'
  and (created_by is null or created_by = (select auth.uid()))
);

drop policy if exists "Admins can read community feedback" on public.community_feedback;
create policy "Admins can read community feedback"
on public.community_feedback for select
to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  )
);

drop policy if exists "Admins can update community feedback" on public.community_feedback;
create policy "Admins can update community feedback"
on public.community_feedback for update
to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  )
)
with check (
  exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  )
);

grant insert on public.community_feedback to anon, authenticated;
grant select, update on public.community_feedback to authenticated;

-- Basic schema assertions for a safe review-time check.
do $$
begin
  if not (select relrowsecurity from pg_class where oid='public.community_news'::regclass) then
    raise exception 'RLS is not enabled on community_news';
  end if;
  if not (select relrowsecurity from pg_class where oid='public.community_feedback'::regclass) then
    raise exception 'RLS is not enabled on community_feedback';
  end if;
end $$;
