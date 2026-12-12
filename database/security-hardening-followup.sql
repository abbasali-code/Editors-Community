-- Follow-up hardening: make the public editor projection invoker-safe and
-- move privileged implementation functions out of PostgREST's exposed schema.
-- Existing public RPC names and return shapes are preserved.

create schema if not exists app_private;
alter schema app_private owner to postgres;
revoke all on schema app_private from public, anon, authenticated;
grant usage on schema app_private to anon, authenticated;

-- 1) The public view now uses caller privileges and the underlying editors RLS.
alter view public.public_editors set (security_invoker = true);
revoke all on public.public_editors from public, anon, authenticated;
grant select on public.public_editors to anon;

-- The anonymous client may read only the fields deliberately present in the view.
grant select (
  id, name, role, bio, city, instagram, created_at, short, exp, projects,
  availability, testimonial, color, skills, insta, portfolio, rubika,
  is_verified, avatar_url, username, avatar_emoji, membership_level, professions
) on table public.editors to anon;
revoke select (email, phone, gender) on table public.editors from public, anon;

drop policy if exists "Public can view editor directory fields" on public.editors;
create policy "Public can view editor directory fields"
on public.editors for select to anon
using (true);

-- 2) Private SECURITY DEFINER implementation of the admin check.
create or replace function app_private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$function$;

-- Keep the existing public RPC name as a SECURITY INVOKER wrapper.
create or replace function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $function$
  select app_private.is_admin();
$function$;

revoke all on function app_private.is_admin() from public, anon, authenticated;
grant execute on function app_private.is_admin() to authenticated;
revoke all on function public.is_admin() from public, anon, authenticated;
grant execute on function public.is_admin() to authenticated;

-- 3) Keep the aggregate vote RPC but put its privileged query implementation
-- in the non-exposed schema. It returns counts and the caller's own vote only.
create or replace function app_private.get_portfolio_vote_counts(
  p_editor_id uuid,
  p_portfolio_id text
)
returns table(likes bigint, dislikes bigint, my_vote smallint)
language sql
stable
security definer
set search_path = ''
as $function$
  select
    count(*) filter (where v.vote = 1),
    count(*) filter (where v.vote = -1),
    coalesce(max(v.vote) filter (where v.voter_id = (select auth.uid())), 0)::smallint
  from public.portfolio_votes v
  where v.editor_id = p_editor_id
    and v.portfolio_id = p_portfolio_id;
$function$;

create or replace function public.get_portfolio_vote_counts(
  p_editor_id uuid,
  p_portfolio_id text
)
returns table(likes bigint, dislikes bigint, my_vote smallint)
language sql
stable
security invoker
set search_path = ''
as $function$
  select *
  from app_private.get_portfolio_vote_counts($1, $2);
$function$;

revoke all on function app_private.get_portfolio_vote_counts(uuid, text) from public, anon, authenticated;
grant execute on function app_private.get_portfolio_vote_counts(uuid, text) to anon, authenticated;
revoke all on function public.get_portfolio_vote_counts(uuid, text) from public, anon, authenticated;
grant execute on function public.get_portfolio_vote_counts(uuid, text) to anon, authenticated;

-- 4) The voting implementation retains its server-side ownership and eligibility
-- checks; only its location and public wrapper security mode change.
create or replace function app_private.cast_portfolio_vote(
  p_editor_id uuid,
  p_portfolio_id text,
  p_vote smallint
)
returns table(likes bigint, dislikes bigint, my_vote smallint)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_uid uuid := (select auth.uid());
  v_exists boolean;
begin
  if v_uid is null then raise exception 'برای رأی دادن ابتدا وارد حساب انجمن شو.'; end if;
  if p_vote is null or p_vote not in (-1, 0, 1) then raise exception 'نوع رأی نامعتبر است.'; end if;
  if p_editor_id is null or nullif(btrim(p_portfolio_id), '') is null then raise exception 'نمونه‌کار نامعتبر است.'; end if;
  if not (
    exists (select 1 from public.community_users cu where cu.id = v_uid)
    or exists (select 1 from public.profiles p where p.id = v_uid and p.role = 'editor')
  ) then raise exception 'فقط اعضای واردشده‌ی انجمن می‌توانند رأی بدهند.'; end if;
  if p_editor_id = v_uid then raise exception 'نمی‌توانی به نمونه‌کار خودت رأی بدهی.'; end if;
  select exists (
    select 1 from public.editors e,
         lateral jsonb_array_elements(coalesce(e.portfolio, '[]'::jsonb)) item(value)
    where e.id = p_editor_id
      and coalesce(item.value ->> 'id', item.value ->> 'link') = p_portfolio_id
  ) into v_exists;
  if not v_exists then raise exception 'این نمونه‌کار پیدا نشد یا حذف شده است.'; end if;
  if p_vote = 0 then
    delete from public.portfolio_votes
    where editor_id = p_editor_id and portfolio_id = p_portfolio_id and voter_id = v_uid;
  else
    insert into public.portfolio_votes(editor_id, portfolio_id, voter_id, vote, updated_at)
    values (p_editor_id, p_portfolio_id, v_uid, p_vote, now())
    on conflict (editor_id, portfolio_id, voter_id)
    do update set vote = excluded.vote, updated_at = now();
  end if;
  return query
  select count(*) filter (where v.vote = 1),
         count(*) filter (where v.vote = -1),
         coalesce(max(v.vote) filter (where v.voter_id = v_uid), 0)::smallint
  from public.portfolio_votes v
  where v.editor_id = p_editor_id and v.portfolio_id = p_portfolio_id;
end;
$function$;

create or replace function public.cast_portfolio_vote(
  p_editor_id uuid,
  p_portfolio_id text,
  p_vote smallint
)
returns table(likes bigint, dislikes bigint, my_vote smallint)
language sql
security invoker
set search_path = ''
as $function$
  select *
  from app_private.cast_portfolio_vote($1, $2, $3);
$function$;

revoke all on function app_private.cast_portfolio_vote(uuid, text, smallint) from public, anon, authenticated;
grant execute on function app_private.cast_portfolio_vote(uuid, text, smallint) to authenticated;
revoke all on function public.cast_portfolio_vote(uuid, text, smallint) from public, anon, authenticated;
grant execute on function public.cast_portfolio_vote(uuid, text, smallint) to authenticated;

-- 5) Assertions: stop if the public view or the compatibility RPCs are not
-- protected exactly as intended.
do $checks$
declare
  v_options text[];
  v_prosecdef boolean;
begin
  select reloptions into v_options
  from pg_class
  where oid = 'public.public_editors'::regclass;

  if not coalesce(v_options @> array['security_invoker=true'], false) then
    raise exception 'public_editors is not SECURITY INVOKER';
  end if;

  if not has_table_privilege('anon', 'public.public_editors', 'SELECT') then
    raise exception 'anon cannot read the public editor view';
  end if;

  if has_column_privilege('anon', 'public.editors', 'email', 'SELECT')
     or has_column_privilege('anon', 'public.editors', 'phone', 'SELECT')
     or has_column_privilege('anon', 'public.editors', 'gender', 'SELECT') then
    raise exception 'anon can still read private editor columns';
  end if;

  if not has_column_privilege('anon', 'public.editors', 'name', 'SELECT')
     or not has_column_privilege('anon', 'public.editors', 'portfolio', 'SELECT') then
    raise exception 'required public editor columns are not granted';
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'editors'
      and policyname = 'Public can view editor directory fields'
      and 'anon' = any(roles)
  ) then
    raise exception 'public editor row policy is missing';
  end if;

  select prosecdef into v_prosecdef from pg_proc where oid = 'public.is_admin()'::regprocedure;
  if v_prosecdef is distinct from false then
    raise exception 'public.is_admin must be an invoker wrapper';
  end if;
  select prosecdef into v_prosecdef from pg_proc where oid = 'public.get_portfolio_vote_counts(uuid,text)'::regprocedure;
  if v_prosecdef is distinct from false then
    raise exception 'public.get_portfolio_vote_counts must be an invoker wrapper';
  end if;
  select prosecdef into v_prosecdef from pg_proc where oid = 'public.cast_portfolio_vote(uuid,text,smallint)'::regprocedure;
  if v_prosecdef is distinct from false then
    raise exception 'public.cast_portfolio_vote must be an invoker wrapper';
  end if;

  if not has_function_privilege('anon', 'public.get_portfolio_vote_counts(uuid,text)', 'EXECUTE')
     or not has_function_privilege('authenticated', 'public.get_portfolio_vote_counts(uuid,text)', 'EXECUTE') then
    raise exception 'vote counts RPC lost its previous public access';
  end if;
  if has_function_privilege('anon', 'public.cast_portfolio_vote(uuid,text,smallint)', 'EXECUTE')
     or not has_function_privilege('authenticated', 'public.cast_portfolio_vote(uuid,text,smallint)', 'EXECUTE') then
    raise exception 'vote submission RPC grants are incorrect';
  end if;
  if has_function_privilege('anon', 'public.is_admin()', 'EXECUTE')
     or not has_function_privilege('authenticated', 'public.is_admin()', 'EXECUTE') then
    raise exception 'admin-check RPC grants are incorrect';
  end if;

  if not has_function_privilege('anon', 'app_private.get_portfolio_vote_counts(uuid,text)', 'EXECUTE')
     or not has_function_privilege('authenticated', 'app_private.get_portfolio_vote_counts(uuid,text)', 'EXECUTE')
     or has_function_privilege('anon', 'app_private.cast_portfolio_vote(uuid,text,smallint)', 'EXECUTE')
     or not has_function_privilege('authenticated', 'app_private.cast_portfolio_vote(uuid,text,smallint)', 'EXECUTE')
     or has_function_privilege('anon', 'app_private.is_admin()', 'EXECUTE')
     or not has_function_privilege('authenticated', 'app_private.is_admin()', 'EXECUTE') then
    raise exception 'private implementation grants are incorrect';
  end if;

  if exists (
    select 1
    from pg_db_role_setting s
    where s.setrole in (0, (select oid from pg_roles where rolname = 'authenticator'))
      and exists (
        select 1 from unnest(s.setconfig) cfg
        where cfg like 'pgrst.db_schemas=%'
          and position('app_private' in cfg) > 0
      )
  ) then
    raise exception 'app_private must not be in PostgREST exposed schemas';
  end if;
end;
$checks$;
