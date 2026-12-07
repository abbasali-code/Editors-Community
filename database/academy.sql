-- Editors Community Academy
-- Run once in Supabase SQL Editor. Uses the existing public.profiles role table.
create extension if not exists pgcrypto;

create schema if not exists private;
grant usage on schema private to anon, authenticated;

create or replace function private.academy_is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'admin'
  );
$$;
revoke all on function private.academy_is_admin() from public, anon, authenticated;
grant execute on function private.academy_is_admin() to anon, authenticated;

create table if not exists public.academy_instructor_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null check (length(trim(display_name)) between 2 and 100),
  bio text not null check (length(trim(bio)) between 20 and 1800),
  expertise text not null check (length(trim(expertise)) between 2 and 300),
  samples jsonb not null check (
    jsonb_typeof(samples) = 'array'
    and jsonb_array_length(samples) between 2 and 6
  ),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  review_note text,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists academy_applications_status_created_idx
  on public.academy_instructor_applications(status, created_at desc);
create index if not exists academy_applications_user_created_idx
  on public.academy_instructor_applications(user_id, created_at desc);
create unique index if not exists academy_one_pending_application_per_user
  on public.academy_instructor_applications(user_id) where status = 'pending';

create table if not exists public.academy_instructors (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  bio text not null default '',
  expertise text not null default '',
  approved_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create or replace function private.academy_sync_instructor_approval()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'approved' and old.status is distinct from new.status then
    insert into public.academy_instructors(user_id, display_name, bio, expertise, approved_at)
    values(new.user_id, new.display_name, new.bio, new.expertise, now())
    on conflict(user_id) do update set
      display_name = excluded.display_name,
      bio = excluded.bio,
      expertise = excluded.expertise,
      approved_at = now();
  end if;
  return new;
end;
$$;
revoke all on function private.academy_sync_instructor_approval() from public, anon, authenticated;
drop trigger if exists academy_application_approval_trigger on public.academy_instructor_applications;
create trigger academy_application_approval_trigger
after update of status on public.academy_instructor_applications
for each row execute function private.academy_sync_instructor_approval();
drop function if exists public.academy_sync_instructor_approval();

create table if not exists public.academy_courses (
  id uuid primary key default gen_random_uuid(),
  instructor_id uuid not null references public.academy_instructors(user_id) on delete cascade,
  title text not null check (length(trim(title)) between 3 and 140),
  description text not null default '' check (length(description) <= 4000),
  course_type text not null check (course_type in ('single','series')),
  category text not null check (category in (
    'thumbnail','trading-profile','ad-poster','logo','typography',
    'motion-graphics','web-developer','programmer','game-developer','ui-ux'
  )),
  tags text[] not null default '{}',
  cover_path text,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists academy_courses_published_recent_idx
  on public.academy_courses(status, created_at desc);
create index if not exists academy_courses_instructor_recent_idx
  on public.academy_courses(instructor_id, created_at desc);
create index if not exists academy_courses_category_recent_idx
  on public.academy_courses(category, created_at desc);
create index if not exists academy_courses_tags_idx
  on public.academy_courses using gin(tags);

create table if not exists public.academy_lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.academy_courses(id) on delete cascade,
  title text not null check (length(trim(title)) between 2 and 140),
  video_url text,
  notes text not null default '' check (length(notes) <= 12000),
  sort_order integer not null default 1 check (sort_order > 0),
  created_at timestamptz not null default now(),
  unique(id, course_id)
);
create index if not exists academy_lessons_course_order_idx
  on public.academy_lessons(course_id, sort_order, created_at);

create table if not exists public.academy_lesson_files (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null,
  lesson_id uuid not null,
  uploader_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null unique,
  file_name text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0),
  created_at timestamptz not null default now(),
  constraint academy_lesson_files_lesson_course_fk
    foreign key(lesson_id, course_id)
    references public.academy_lessons(id, course_id) on delete cascade
);
create index if not exists academy_lesson_files_course_idx
  on public.academy_lesson_files(course_id, lesson_id);

create table if not exists public.academy_comments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.academy_courses(id) on delete cascade,
  parent_id uuid references public.academy_comments(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null default 'کاربر انجمن',
  body text not null check (length(trim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists academy_comments_course_created_idx
  on public.academy_comments(course_id, created_at);
create index if not exists academy_comments_parent_idx
  on public.academy_comments(parent_id);

create table if not exists public.academy_course_votes (
  course_id uuid not null references public.academy_courses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  vote smallint not null check (vote in (-1,1)),
  created_at timestamptz not null default now(),
  primary key(course_id, user_id)
);
create table if not exists public.academy_reactions (
  course_id uuid not null references public.academy_courses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  emoji text not null check (length(emoji) between 1 and 16),
  created_at timestamptz not null default now(),
  primary key(course_id, user_id, emoji)
);

create table if not exists public.academy_course_feedback_counts (
  course_id uuid primary key references public.academy_courses(id) on delete cascade,
  likes integer not null default 0 check (likes >= 0),
  dislikes integer not null default 0 check (dislikes >= 0),
  updated_at timestamptz not null default now()
);
create table if not exists public.academy_course_reaction_counts (
  course_id uuid not null references public.academy_courses(id) on delete cascade,
  emoji text not null check (length(emoji) between 1 and 16),
  reaction_count integer not null default 0 check (reaction_count >= 0),
  primary key(course_id, emoji)
);

create or replace function private.academy_update_course_vote_counts()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.academy_course_feedback_counts(course_id, likes, dislikes)
    values(new.course_id, case when new.vote = 1 then 1 else 0 end, case when new.vote = -1 then 1 else 0 end)
    on conflict(course_id) do update set
      likes = public.academy_course_feedback_counts.likes + excluded.likes,
      dislikes = public.academy_course_feedback_counts.dislikes + excluded.dislikes,
      updated_at = now();
    return new;
  elsif tg_op = 'DELETE' then
    update public.academy_course_feedback_counts
    set likes = greatest(0, likes - case when old.vote = 1 then 1 else 0 end),
        dislikes = greatest(0, dislikes - case when old.vote = -1 then 1 else 0 end),
        updated_at = now()
    where course_id = old.course_id;
    return old;
  else
    update public.academy_course_feedback_counts
    set likes = greatest(0, likes - case when old.vote = 1 then 1 else 0 end),
        dislikes = greatest(0, dislikes - case when old.vote = -1 then 1 else 0 end),
        updated_at = now()
    where course_id = old.course_id;
    insert into public.academy_course_feedback_counts(course_id, likes, dislikes)
    values(new.course_id, case when new.vote = 1 then 1 else 0 end, case when new.vote = -1 then 1 else 0 end)
    on conflict(course_id) do update set
      likes = public.academy_course_feedback_counts.likes + excluded.likes,
      dislikes = public.academy_course_feedback_counts.dislikes + excluded.dislikes,
      updated_at = now();
    return new;
  end if;
end;
$$;
revoke all on function private.academy_update_course_vote_counts() from public, anon, authenticated;
drop trigger if exists academy_votes_count_trigger on public.academy_course_votes;
create trigger academy_votes_count_trigger
after insert or update or delete on public.academy_course_votes
for each row execute function private.academy_update_course_vote_counts();

create or replace function private.academy_update_course_reaction_counts()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.academy_course_reaction_counts(course_id, emoji, reaction_count)
    values(new.course_id, new.emoji, 1)
    on conflict(course_id, emoji) do update set
      reaction_count = public.academy_course_reaction_counts.reaction_count + 1;
    return new;
  else
    update public.academy_course_reaction_counts
    set reaction_count = greatest(0, reaction_count - 1)
    where course_id = old.course_id and emoji = old.emoji;
    delete from public.academy_course_reaction_counts
    where course_id = old.course_id and emoji = old.emoji and reaction_count = 0;
    return old;
  end if;
end;
$$;
revoke all on function private.academy_update_course_reaction_counts() from public, anon, authenticated;
drop trigger if exists academy_reactions_count_trigger on public.academy_reactions;
create trigger academy_reactions_count_trigger
after insert or delete on public.academy_reactions
for each row execute function private.academy_update_course_reaction_counts();

insert into public.academy_course_feedback_counts(course_id, likes, dislikes)
select c.id,
  count(v.*) filter (where v.vote = 1)::integer,
  count(v.*) filter (where v.vote = -1)::integer
from public.academy_courses c
left join public.academy_course_votes v on v.course_id = c.id
group by c.id
on conflict(course_id) do update set
  likes = excluded.likes,
  dislikes = excluded.dislikes,
  updated_at = now();

delete from public.academy_course_reaction_counts;
insert into public.academy_course_reaction_counts(course_id, emoji, reaction_count)
select course_id, emoji, count(*)::integer
from public.academy_reactions
group by course_id, emoji
on conflict(course_id, emoji) do update set reaction_count = excluded.reaction_count;

create table if not exists public.academy_saved_courses (
  course_id uuid not null references public.academy_courses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(course_id, user_id)
);
create table if not exists public.academy_bookmarks (
  course_id uuid not null references public.academy_courses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(course_id, user_id)
);


-- Invoker RPC reads public aggregate counters and only the caller's own vote/reactions.
create or replace function public.academy_get_course_feedback(p_course_id uuid)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'likes', coalesce((
      select counts.likes
      from public.academy_course_feedback_counts counts
      where counts.course_id = p_course_id
    ), 0),
    'dislikes', coalesce((
      select counts.dislikes
      from public.academy_course_feedback_counts counts
      where counts.course_id = p_course_id
    ), 0),
    'my_vote', coalesce((
      select v.vote
      from public.academy_course_votes v
      where v.course_id = p_course_id
        and v.user_id = (select auth.uid())
      limit 1
    ), 0),
    'reactions', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'emoji', counts.emoji,
          'count', counts.reaction_count,
          'mine', exists (
            select 1
            from public.academy_reactions mine
            where mine.course_id = counts.course_id
              and mine.emoji = counts.emoji
              and mine.user_id = (select auth.uid())
          )
        )
        order by counts.reaction_count desc, counts.emoji
      )
      from public.academy_course_reaction_counts counts
      where counts.course_id = p_course_id and counts.reaction_count > 0
    ), '[]'::jsonb)
  );
$$;
revoke all on function public.academy_get_course_feedback(uuid) from public;
grant execute on function public.academy_get_course_feedback(uuid) to anon, authenticated;


alter table public.academy_instructor_applications enable row level security;
alter table public.academy_instructors enable row level security;
alter table public.academy_courses enable row level security;
alter table public.academy_lessons enable row level security;
alter table public.academy_lesson_files enable row level security;
alter table public.academy_comments enable row level security;
alter table public.academy_course_votes enable row level security;
alter table public.academy_reactions enable row level security;
alter table public.academy_saved_courses enable row level security;
alter table public.academy_bookmarks enable row level security;
alter table public.academy_course_feedback_counts enable row level security;
alter table public.academy_course_reaction_counts enable row level security;

drop policy if exists "academy applications read own or admin" on public.academy_instructor_applications;
create policy "academy applications read own or admin"
on public.academy_instructor_applications for select to authenticated
using (user_id = (select auth.uid()) or private.academy_is_admin());
drop policy if exists "academy users submit instructor applications" on public.academy_instructor_applications;
create policy "academy users submit instructor applications"
on public.academy_instructor_applications for insert to authenticated
with check (
  user_id = (select auth.uid())
  and not exists (select 1 from public.academy_instructors i where i.user_id = (select auth.uid()))
  and not exists (
    select 1 from public.academy_instructor_applications a
    where a.user_id = (select auth.uid()) and a.status = 'pending'
  )
);
drop policy if exists "academy admins review applications" on public.academy_instructor_applications;
create policy "academy admins review applications"
on public.academy_instructor_applications for update to authenticated
using (private.academy_is_admin())
with check (private.academy_is_admin());

drop policy if exists "academy instructors public read" on public.academy_instructors;
create policy "academy instructors public read"
on public.academy_instructors for select to anon, authenticated using (true);
drop policy if exists "academy admins manage instructors" on public.academy_instructors;
create policy "academy admins manage instructors"
on public.academy_instructors for all to authenticated
using (private.academy_is_admin()) with check (private.academy_is_admin());

drop policy if exists "academy published courses or owners can read" on public.academy_courses;
create policy "academy published courses or owners can read"
on public.academy_courses for select to anon, authenticated
using (status = 'published' or instructor_id = (select auth.uid()) or private.academy_is_admin());
drop policy if exists "academy instructors create courses" on public.academy_courses;
create policy "academy instructors create courses"
on public.academy_courses for insert to authenticated
with check (
  instructor_id = (select auth.uid())
  and exists (select 1 from public.academy_instructors i where i.user_id = (select auth.uid()))
);
drop policy if exists "academy instructors update own courses" on public.academy_courses;
create policy "academy instructors update own courses"
on public.academy_courses for update to authenticated
using (instructor_id = (select auth.uid()) or private.academy_is_admin())
with check (instructor_id = (select auth.uid()) or private.academy_is_admin());
drop policy if exists "academy instructors delete own courses" on public.academy_courses;
create policy "academy instructors delete own courses"
on public.academy_courses for delete to authenticated
using (instructor_id = (select auth.uid()) or private.academy_is_admin());

drop policy if exists "academy lessons read with course access" on public.academy_lessons;
create policy "academy lessons read with course access"
on public.academy_lessons for select to anon, authenticated
using (exists (
  select 1 from public.academy_courses c
  where c.id = academy_lessons.course_id
    and (c.status = 'published' or c.instructor_id = (select auth.uid()) or private.academy_is_admin())
));
drop policy if exists "academy instructors manage own lessons" on public.academy_lessons;
create policy "academy instructors manage own lessons"
on public.academy_lessons for all to authenticated
using (exists (
  select 1 from public.academy_courses c
  where c.id = academy_lessons.course_id
    and (c.instructor_id = (select auth.uid()) or private.academy_is_admin())
))
with check (exists (
  select 1 from public.academy_courses c
  where c.id = academy_lessons.course_id
    and (c.instructor_id = (select auth.uid()) or private.academy_is_admin())
));

drop policy if exists "academy files read with course access" on public.academy_lesson_files;
create policy "academy files read with course access"
on public.academy_lesson_files for select to anon, authenticated
using (exists (
  select 1 from public.academy_courses c
  where c.id = academy_lesson_files.course_id
    and (c.status = 'published' or c.instructor_id = (select auth.uid()) or private.academy_is_admin())
));
drop policy if exists "academy instructors add lesson files" on public.academy_lesson_files;
create policy "academy instructors add lesson files"
on public.academy_lesson_files for insert to authenticated
with check (
  uploader_id = (select auth.uid())
  and exists (
    select 1 from public.academy_courses c
    where c.id = academy_lesson_files.course_id and c.instructor_id = (select auth.uid())
  )
);
drop policy if exists "academy instructors remove lesson files" on public.academy_lesson_files;
create policy "academy instructors remove lesson files"
on public.academy_lesson_files for delete to authenticated
using (uploader_id = (select auth.uid()) or private.academy_is_admin());

drop policy if exists "academy comments read public course" on public.academy_comments;
create policy "academy comments read public course"
on public.academy_comments for select to anon, authenticated
using (exists (
  select 1 from public.academy_courses c
  where c.id = academy_comments.course_id
    and (c.status = 'published' or c.instructor_id = (select auth.uid()) or private.academy_is_admin())
));
drop policy if exists "academy users comment on published courses and instructors reply" on public.academy_comments;
create policy "academy users comment on published courses and instructors reply"
on public.academy_comments for insert to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.academy_courses c
    where c.id = academy_comments.course_id
      and (c.status = 'published' or c.instructor_id = (select auth.uid()))
  )
  and (
    parent_id is null
    or exists (
      select 1
      from public.academy_comments parent
      join public.academy_courses c on c.id = parent.course_id
      where parent.id = academy_comments.parent_id
        and parent.course_id = academy_comments.course_id
        and parent.parent_id is null
        and c.instructor_id = (select auth.uid())
    )
  )
);
drop policy if exists "academy authors or course owners delete comments" on public.academy_comments;
create policy "academy authors or course owners delete comments"
on public.academy_comments for delete to authenticated
using (
  user_id = (select auth.uid())
  or exists (select 1 from public.academy_courses c where c.id = academy_comments.course_id and c.instructor_id = (select auth.uid()))
  or private.academy_is_admin()
);

drop policy if exists "academy course feedback counts public read" on public.academy_course_feedback_counts;
create policy "academy course feedback counts public read"
on public.academy_course_feedback_counts for select to anon, authenticated
using (exists (
  select 1 from public.academy_courses c
  where c.id = academy_course_feedback_counts.course_id
    and (c.status = 'published' or c.instructor_id = (select auth.uid()) or private.academy_is_admin())
));

drop policy if exists "academy course reaction counts public read" on public.academy_course_reaction_counts;
create policy "academy course reaction counts public read"
on public.academy_course_reaction_counts for select to anon, authenticated
using (exists (
  select 1 from public.academy_courses c
  where c.id = academy_course_reaction_counts.course_id
    and (c.status = 'published' or c.instructor_id = (select auth.uid()) or private.academy_is_admin())
));

drop policy if exists "academy votes public read" on public.academy_course_votes;
drop policy if exists "academy users read own votes" on public.academy_course_votes;
create policy "academy users read own votes"
on public.academy_course_votes for select to authenticated
using (user_id = (select auth.uid()));
drop policy if exists "academy users create own votes" on public.academy_course_votes;
create policy "academy users create own votes"
on public.academy_course_votes for insert to authenticated
with check (user_id = (select auth.uid()) and exists (
  select 1 from public.academy_courses c where c.id = academy_course_votes.course_id and c.status = 'published'
));
drop policy if exists "academy users update own votes" on public.academy_course_votes;
create policy "academy users update own votes"
on public.academy_course_votes for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));
drop policy if exists "academy users remove own votes" on public.academy_course_votes;
create policy "academy users remove own votes"
on public.academy_course_votes for delete to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "academy reactions public read" on public.academy_reactions;
drop policy if exists "academy users read own reactions" on public.academy_reactions;
create policy "academy users read own reactions"
on public.academy_reactions for select to authenticated
using (user_id = (select auth.uid()));
drop policy if exists "academy users add own reactions" on public.academy_reactions;
create policy "academy users add own reactions"
on public.academy_reactions for insert to authenticated
with check (user_id = (select auth.uid()) and exists (
  select 1 from public.academy_courses c where c.id = academy_reactions.course_id and c.status = 'published'
));
drop policy if exists "academy users remove own reactions" on public.academy_reactions;
create policy "academy users remove own reactions"
on public.academy_reactions for delete to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "academy saved list private access" on public.academy_saved_courses;
create policy "academy saved list private access"
on public.academy_saved_courses for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));
drop policy if exists "academy bookmarks private access" on public.academy_bookmarks;
create policy "academy bookmarks private access"
on public.academy_bookmarks for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

grant select, insert, update on public.academy_instructor_applications to authenticated;
grant select on public.academy_instructors to anon, authenticated;
grant insert, update, delete on public.academy_instructors to authenticated;
grant select, insert, update, delete on public.academy_courses to anon, authenticated;
grant select, insert, update, delete on public.academy_lessons to anon, authenticated;
grant select, insert, delete on public.academy_lesson_files to anon, authenticated;
grant select, insert, delete on public.academy_comments to anon, authenticated;
grant select (course_id, user_id, vote) on public.academy_course_votes to anon, authenticated;
grant insert, update, delete on public.academy_course_votes to authenticated;
grant select (course_id, user_id, emoji) on public.academy_reactions to anon, authenticated;
grant insert, delete on public.academy_reactions to authenticated;
grant select on public.academy_course_feedback_counts, public.academy_course_reaction_counts to anon, authenticated;
grant select, insert, delete on public.academy_saved_courses to authenticated;
grant select, insert, delete on public.academy_bookmarks to authenticated;
drop function if exists public.academy_is_admin();

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values (
  'academy-files',
  'academy-files',
  false,
  20971520,
  array[
    'application/pdf',
    'image/jpeg','image/png','image/webp','image/gif',
    'text/plain','text/markdown',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ]::text[]
)
on conflict(id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "academy approved instructors upload files" on storage.objects;
create policy "academy approved instructors upload files"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'academy-files'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and exists (select 1 from public.academy_instructors i where i.user_id = (select auth.uid()))
);
drop policy if exists "academy files read for published courses or owners" on storage.objects;
create policy "academy files read for published courses or owners"
on storage.objects for select to anon, authenticated
using (
  bucket_id = 'academy-files'
  and (
    exists (
      select 1 from public.academy_courses c
      where c.cover_path = storage.objects.name
        and (c.status = 'published' or c.instructor_id = (select auth.uid()) or private.academy_is_admin())
    )
    or exists (
      select 1
      from public.academy_lesson_files f
      join public.academy_courses c on c.id = f.course_id
      where f.storage_path = storage.objects.name
        and (c.status = 'published' or c.instructor_id = (select auth.uid()) or private.academy_is_admin())
    )
  )
);
drop policy if exists "academy instructors delete own files" on storage.objects;
create policy "academy instructors delete own files"
on storage.objects for delete to authenticated
using (
  bucket_id = 'academy-files'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and exists (select 1 from public.academy_instructors i where i.user_id = (select auth.uid()))
);
