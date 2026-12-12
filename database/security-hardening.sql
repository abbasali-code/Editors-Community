-- Editors Community security hardening
-- Apply first to a Supabase development branch, verify the checks, then promote separately.

-- 1) Public editor projection. Private contact and demographic fields are intentionally excluded.
create or replace view public.public_editors
with (security_barrier = true, security_invoker = false)
as
select
  id, name, role, bio, city, instagram, created_at, short, exp, projects,
  availability, testimonial, color, skills, insta, portfolio, rubika,
  is_verified, avatar_url, username, avatar_emoji, membership_level, professions
from public.editors;

alter view public.public_editors owner to postgres;
revoke all on public.public_editors from public, anon, authenticated;
grant select on public.public_editors to anon, authenticated;

drop policy if exists "Public can view editor profiles" on public.editors;
drop policy if exists "Editors can view own profile" on public.editors;
create policy "Editors can view own profile"
on public.editors for select to authenticated
using ((select auth.uid()) = id);

revoke select on table public.editors from public, anon;
revoke select (
  id, name, role, bio, city, instagram, created_at, short, exp, projects,
  email, availability, testimonial, color, skills, insta, portfolio, phone,
  rubika, is_verified, avatar_url, username, gender, avatar_emoji,
  membership_level, professions
) on table public.editors from public, anon;
grant select on table public.editors to authenticated;

-- Editors may update profile fields, but not membership_level.
-- is_verified stays behind the database trigger below.
revoke update on table public.editors from public, anon, authenticated;
revoke update (
  id, name, role, bio, city, instagram, created_at, short, exp, projects,
  email, availability, testimonial, color, skills, insta, portfolio, phone,
  rubika, is_verified, avatar_url, username, gender, avatar_emoji,
  membership_level, professions
) on table public.editors from public, anon, authenticated;
grant update (
  name, role, bio, city, short, exp, projects, email, availability,
  testimonial, color, skills, insta, portfolio, phone, rubika, is_verified,
  avatar_url, username, gender, avatar_emoji, professions
) on table public.editors to authenticated;

-- 2) Public employer directory fields only.
revoke select on table public.employers from public, anon, authenticated;
revoke select (
  id, display_name, first_name, last_name, gender, age, phone,
  contact_platform, contact_id, city, email, created_at
) on table public.employers from public, anon, authenticated;
grant select (
  id, display_name, city, contact_platform, contact_id, created_at
) on table public.employers to anon, authenticated;

-- 3) An Auth account can have only one pending editor application.
create unique index if not exists membership_applications_one_pending_editor_per_user_idx
on public.membership_applications (auth_user_id)
where member_type = 'editor'
  and status = 'pending'
  and auth_user_id is not null;

revoke insert on table public.membership_applications from public, anon;
grant insert on table public.membership_applications to authenticated;
drop policy if exists "Anyone can submit membership applications" on public.membership_applications;
drop policy if exists "Authenticated editors can submit own membership applications" on public.membership_applications;
create policy "Authenticated editors can submit own membership applications"
on public.membership_applications for insert to authenticated
with check (
  member_type = 'editor'
  and auth_user_id = (select auth.uid())
  and status = 'pending'
  and admin_note = ''
  and reviewed_at is null
  and not exists (
    select 1 from public.editors e where e.id = (select auth.uid())
  )
);

-- Verification submissions also require the owner of the eligible editor profile.
revoke insert on table public.verification_requests from public, anon;
grant insert on table public.verification_requests to authenticated;
drop policy if exists "Anyone can submit verification requests" on public.verification_requests;
drop policy if exists "Editors can submit own verification requests" on public.verification_requests;
create policy "Editors can submit own verification requests"
on public.verification_requests for insert to authenticated
with check (
  status = 'pending'
  and admin_note = ''
  and reviewed_at is null
  and exists (
    select 1
    from public.editors e
    where e.id = (select auth.uid())
      and lower(btrim(e.name)) = lower(btrim(username))
      and e.is_verified is not true
      and jsonb_typeof(coalesce(e.portfolio, '[]'::jsonb)) = 'array'
      and jsonb_array_length(coalesce(e.portfolio, '[]'::jsonb)) >= 6
  )
);

-- 4) A user cannot promote their own membership tier or verification status.
create or replace function public.guard_editor_verification()
returns trigger
language plpgsql
set search_path = ''
as $function$
begin
  if new.is_verified is distinct from old.is_verified
     or new.membership_level is distinct from old.membership_level then
    if current_user not in ('postgres', 'service_role', 'supabase_admin')
       and not public.is_admin() then
      raise exception 'Only an administrator can change verification or membership level'
        using errcode = '42501';
    end if;
  end if;
  return new;
end;
$function$;

drop trigger if exists guard_editor_verification_trigger on public.editors;
drop trigger if exists guard_editor_verification on public.editors;
create trigger guard_editor_verification_trigger
before update of is_verified, membership_level
on public.editors
for each row
execute function public.guard_editor_verification();

-- This DDL event trigger needs no direct client EXECUTE privilege.
revoke all on function public.rls_auto_enable() from public, anon, authenticated;

-- 5) Remove executable/web document upload types from the public portfolio bucket.
-- Existing files and their public URLs are not deleted; code samples continue as text/plain.
-- Keep the bucket's existing 200 MB per-object limit for editor portfolios.
update storage.buckets
set allowed_mime_types = array[
  'image/jpeg', 'image/png', 'image/webp', 'image/gif',
  'video/mp4', 'video/webm', 'video/quicktime',
  'application/pdf', 'text/plain'
]::text[]
where id = 'portfolio-files';

-- Membership uploads require an authenticated owner, exact folder shape, safe MIME type and size.
drop policy if exists "Applicants can upload membership assets" on storage.objects;
drop policy if exists "Authenticated applicants upload own membership assets" on storage.objects;
create policy "Authenticated applicants upload own membership assets"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'portfolio-files'
  and (storage.foldername(name))[1] = 'applications'
  and (storage.foldername(name))[2] = (select auth.uid())::text
  and (storage.foldername(name))[3] in ('avatar', 'portfolio')
  and array_length(storage.foldername(name), 1) = 3
  and (
    (
      (storage.foldername(name))[3] = 'avatar'
      and lower(coalesce(metadata ->> 'mimetype', '')) = 'image/webp'
      and split_part(name, '/', 4) ~* '^[0-9a-f-]{36}-avatar\.webp$'
      and case
        when coalesce(metadata ->> 'size', '') ~ '^[0-9]+$'
          then (metadata ->> 'size')::bigint between 1 and 5 * 1024 * 1024
        else false
      end
    )
    or
    (
      (storage.foldername(name))[3] = 'portfolio'
      and split_part(name, '/', 4) ~* '^[0-9a-f-]{36}-.+\.(jpg|jpeg|png|webp|gif|mp4|webm|pdf)$'
      and case
        when coalesce(metadata ->> 'size', '') ~ '^[0-9]+$'
          then (metadata ->> 'size')::bigint between 1 and 20 * 1024 * 1024
        else false
      end
      and (
        (lower(metadata ->> 'mimetype') = 'image/jpeg' and lower(name) ~ '\.(jpg|jpeg)$')
        or (lower(metadata ->> 'mimetype') = 'image/png' and lower(name) ~ '\.png$')
        or (lower(metadata ->> 'mimetype') = 'image/webp' and lower(name) ~ '\.webp$')
        or (lower(metadata ->> 'mimetype') = 'image/gif' and lower(name) ~ '\.gif$')
        or (lower(metadata ->> 'mimetype') = 'video/mp4' and lower(name) ~ '\.mp4$')
        or (lower(metadata ->> 'mimetype') = 'video/webm' and lower(name) ~ '\.webm$')
        or (lower(metadata ->> 'mimetype') = 'application/pdf' and lower(name) ~ '\.pdf$')
      )
    )
  )
);

-- Verification attachment uploads are limited to the signed-in, eligible editor.
drop policy if exists "Editors upload own verification request files" on storage.objects;
create policy "Editors upload own verification request files"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'portfolio-files'
  and (storage.foldername(name))[1] = 'verification-requests'
  and (storage.foldername(name))[2] = (select auth.uid())::text
  and array_length(storage.foldername(name), 1) = 2
  and exists (
    select 1 from public.editors e
    where e.id = (select auth.uid())
      and e.is_verified is not true
      and jsonb_typeof(coalesce(e.portfolio, '[]'::jsonb)) = 'array'
      and jsonb_array_length(coalesce(e.portfolio, '[]'::jsonb)) >= 6
  )
  and split_part(name, '/', 3) ~* '^[0-9a-f-]{36}-.+\.(jpg|jpeg|png|webp|gif|mp4|webm|mov|m4v|pdf)$'
  and case
    when coalesce(metadata ->> 'size', '') ~ '^[0-9]+$'
      then (metadata ->> 'size')::bigint between 1 and 20 * 1024 * 1024
    else false
  end
  and (
    (lower(metadata ->> 'mimetype') = 'image/jpeg' and lower(name) ~ '\.(jpg|jpeg)$')
    or (lower(metadata ->> 'mimetype') = 'image/png' and lower(name) ~ '\.png$')
    or (lower(metadata ->> 'mimetype') = 'image/webp' and lower(name) ~ '\.webp$')
    or (lower(metadata ->> 'mimetype') = 'image/gif' and lower(name) ~ '\.gif$')
    or (lower(metadata ->> 'mimetype') = 'video/mp4' and lower(name) ~ '\.mp4$')
    or (lower(metadata ->> 'mimetype') = 'video/webm' and lower(name) ~ '\.webm$')
    or (lower(metadata ->> 'mimetype') = 'video/quicktime' and lower(name) ~ '\.(mov|m4v)$')
    or (lower(metadata ->> 'mimetype') = 'application/pdf' and lower(name) ~ '\.pdf$')
  )
);

drop policy if exists "Editors delete own verification request files" on storage.objects;
create policy "Editors delete own verification request files"
on storage.objects for delete to authenticated
using (
  bucket_id = 'portfolio-files'
  and (storage.foldername(name))[1] = 'verification-requests'
  and (storage.foldername(name))[2] = (select auth.uid())::text
);

-- Permit cleanup of partially uploaded membership assets by their owner.
drop policy if exists "Editors delete own application portfolio files" on storage.objects;
drop policy if exists "Applicants delete own membership assets" on storage.objects;
create policy "Applicants delete own membership assets"
on storage.objects for delete to authenticated
using (
  bucket_id = 'portfolio-files'
  and (storage.foldername(name))[1] = 'applications'
  and (storage.foldername(name))[2] = (select auth.uid())::text
  and (storage.foldername(name))[3] in ('avatar', 'portfolio')
);

-- 6) Fail the migration if important grants or policies are not in the expected state.
do $checks$
begin
  if has_table_privilege('anon', 'public.editors', 'SELECT')
     or has_column_privilege('anon', 'public.editors', 'email', 'SELECT')
     or has_column_privilege('anon', 'public.editors', 'phone', 'SELECT')
     or has_column_privilege('anon', 'public.editors', 'gender', 'SELECT') then
    raise exception 'Public SELECT is still granted on private editor data';
  end if;

  if not has_table_privilege('anon', 'public.public_editors', 'SELECT') then
    raise exception 'The public editor projection is not readable by anon';
  end if;

  if has_table_privilege('anon', 'public.employers', 'SELECT')
     or has_column_privilege('anon', 'public.employers', 'email', 'SELECT')
     or has_column_privilege('anon', 'public.employers', 'phone', 'SELECT')
     or has_column_privilege('anon', 'public.employers', 'age', 'SELECT')
     or has_column_privilege('anon', 'public.employers', 'gender', 'SELECT')
     or has_column_privilege('anon', 'public.employers', 'first_name', 'SELECT')
     or has_column_privilege('anon', 'public.employers', 'last_name', 'SELECT') then
    raise exception 'Private employer fields are still publicly readable';
  end if;

  if not has_column_privilege('anon', 'public.employers', 'display_name', 'SELECT')
     or not has_column_privilege('anon', 'public.employers', 'contact_id', 'SELECT') then
    raise exception 'Required public employer directory fields are not readable';
  end if;

  if has_column_privilege('anon', 'public.editors', 'membership_level', 'UPDATE')
     or has_column_privilege('authenticated', 'public.editors', 'membership_level', 'UPDATE') then
    raise exception 'An untrusted role can still update membership_level';
  end if;

  if has_table_privilege('anon', 'public.membership_applications', 'INSERT') then
    raise exception 'Anonymous membership application inserts are still granted';
  end if;

  if has_table_privilege('anon', 'public.verification_requests', 'INSERT') then
    raise exception 'Anonymous verification request inserts are still granted';
  end if;

  if exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Applicants can upload membership assets'
  ) then
    raise exception 'The old anonymous membership upload policy still exists';
  end if;

  if exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'verification_requests'
      and policyname = 'Anyone can submit verification requests'
  ) then
    raise exception 'The old anonymous verification request policy still exists';
  end if;
end;
$checks$;
