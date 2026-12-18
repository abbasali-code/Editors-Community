-- Editors Community: accepted-order private chat
-- This script has already been applied to the connected Supabase project.
-- Keep it in version control so the database setup can be reproduced.

create table if not exists public.order_chats (
  id uuid primary key default gen_random_uuid(),
  request_id uuid references public.employer_requests(id) on delete set null,
  offer_id uuid unique references public.employer_order_offers(id) on delete set null,
  editor_id uuid not null references auth.users(id) on delete cascade,
  employer_id uuid not null references auth.users(id) on delete cascade,
  order_title text not null,
  order_description text not null default '',
  profession_id text not null,
  order_price numeric not null,
  order_days integer,
  editor_price numeric not null,
  editor_days integer not null,
  editor_name text not null,
  editor_city text,
  editor_role text,
  editor_avatar_url text,
  editor_avatar_emoji text,
  employer_name text not null,
  employer_city text,
  employer_phone text,
  employer_contact_platform text,
  employer_contact_id text,
  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now(),
  constraint order_chats_distinct_participants check (editor_id <> employer_id),
  constraint order_chats_positive_values check (order_price > 0 and editor_price > 0 and editor_days > 0)
);
create index if not exists order_chats_editor_recent_idx on public.order_chats(editor_id,last_message_at desc);
create index if not exists order_chats_employer_recent_idx on public.order_chats(employer_id,last_message_at desc);

create table if not exists public.order_chat_messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references public.order_chats(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text not null default '',
  message_type text not null default 'text' check (message_type in ('text','file')),
  file_path text,
  file_name text,
  file_mime text,
  file_size bigint,
  created_at timestamptz not null default now(),
  constraint order_chat_message_content check (
    (message_type = 'text' and length(trim(body)) between 1 and 5000 and file_path is null)
    or
    (message_type = 'file' and file_path is not null and length(trim(file_name)) > 0 and file_size > 0)
  )
);
create index if not exists order_chat_messages_chat_created_idx on public.order_chat_messages(chat_id,created_at);

alter table public.order_chats enable row level security;
alter table public.order_chat_messages enable row level security;
drop policy if exists "Order chat participants can read chats" on public.order_chats;
create policy "Order chat participants can read chats"
on public.order_chats for select to authenticated
using (auth.uid() = editor_id or auth.uid() = employer_id);
drop policy if exists "Order chat participants can read messages" on public.order_chat_messages;
create policy "Order chat participants can read messages"
on public.order_chat_messages for select to authenticated
using (exists (select 1 from public.order_chats c where c.id=order_chat_messages.chat_id and auth.uid() in (c.editor_id,c.employer_id)));
drop policy if exists "Order chat participants can send messages" on public.order_chat_messages;
create policy "Order chat participants can send messages"
on public.order_chat_messages for insert to authenticated
with check (sender_id=auth.uid() and exists (select 1 from public.order_chats c where c.id=order_chat_messages.chat_id and auth.uid() in (c.editor_id,c.employer_id)));
grant select on public.order_chats to authenticated;
grant select,insert on public.order_chat_messages to authenticated;

create or replace function public.create_order_chat_after_accept()
returns trigger language plpgsql set search_path=''
as $$
begin
  if new.status='accepted' and old.status is distinct from new.status then
    insert into public.order_chats (
      request_id,offer_id,editor_id,employer_id,order_title,order_description,profession_id,order_price,order_days,
      editor_price,editor_days,editor_name,editor_city,editor_role,editor_avatar_url,editor_avatar_emoji,
      employer_name,employer_city,employer_phone,employer_contact_platform,employer_contact_id
    )
    select new.request_id,new.id,new.editor_id,new.employer_id,r.title,r.description,r.profession_id,r.price_amount,r.deadline_days,
      new.proposed_price,new.proposed_days,e.name,e.city,e.role,e.avatar_url,e.avatar_emoji,
      emp.display_name,emp.city,emp.phone,emp.contact_platform,emp.contact_id
    from public.employer_requests r
    join public.editors e on e.id=new.editor_id
    join public.employers emp on emp.id=new.employer_id
    where r.id=new.request_id
    on conflict (offer_id) do nothing;
  end if;
  return new;
end;
$$;
revoke all on function public.create_order_chat_after_accept() from public,anon,authenticated;
drop trigger if exists create_order_chat_after_accept on public.employer_order_offers;
create trigger create_order_chat_after_accept after update of status on public.employer_order_offers
for each row execute function public.create_order_chat_after_accept();

insert into public.order_chats (
  request_id,offer_id,editor_id,employer_id,order_title,order_description,profession_id,order_price,order_days,
  editor_price,editor_days,editor_name,editor_city,editor_role,editor_avatar_url,editor_avatar_emoji,
  employer_name,employer_city,employer_phone,employer_contact_platform,employer_contact_id
)
select o.request_id,o.id,o.editor_id,o.employer_id,r.title,r.description,r.profession_id,r.price_amount,r.deadline_days,
  o.proposed_price,o.proposed_days,e.name,e.city,e.role,e.avatar_url,e.avatar_emoji,
  emp.display_name,emp.city,emp.phone,emp.contact_platform,emp.contact_id
from public.employer_order_offers o
join public.employer_requests r on r.id=o.request_id
join public.editors e on e.id=o.editor_id
join public.employers emp on emp.id=o.employer_id
where o.status='accepted'
on conflict (offer_id) do nothing;

create or replace function private.touch_order_chat_after_message()
returns trigger language plpgsql security definer set search_path=''
as $$
begin
  update public.order_chats set last_message_at=new.created_at where id=new.chat_id;
  return new;
end;
$$;
revoke all on function private.touch_order_chat_after_message() from public,anon,authenticated;
drop trigger if exists touch_order_chat_after_message on public.order_chat_messages;
create trigger touch_order_chat_after_message after insert on public.order_chat_messages
for each row execute function private.touch_order_chat_after_message();

create or replace function public.route_accepted_offer_notification_to_chat()
returns trigger language plpgsql set search_path=''
as $$
begin
  if new.kind='project_offer_accepted' then new.target_url:='#/chat-latest'; end if;
  return new;
end;
$$;
revoke all on function public.route_accepted_offer_notification_to_chat() from public,anon,authenticated;
drop trigger if exists route_accepted_offer_notification_to_chat on public.editor_notifications;
create trigger route_accepted_offer_notification_to_chat before insert on public.editor_notifications
for each row execute function public.route_accepted_offer_notification_to_chat();

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('order-chat-files','order-chat-files',false,20971520,array[
  'application/octet-stream','application/pdf','application/json','application/xml','text/xml','text/plain','text/markdown',
  'text/html','text/css','text/javascript','application/javascript','application/x-javascript','application/x-httpd-php',
  'text/x-php','text/x-python','text/x-java-source','text/x-c','text/x-c++','text/x-c++src','application/sql',
  'image/jpeg','image/png','image/webp','image/gif','image/svg+xml','video/mp4','video/quicktime','video/webm',
  'audio/mpeg','audio/mp4','audio/wav','audio/ogg'
]::text[])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "Order chat participants can upload allowed files" on storage.objects;
create policy "Order chat participants can upload allowed files" on storage.objects for insert to authenticated
with check (
  bucket_id='order-chat-files' and (storage.foldername(name))[2]=(select auth.uid())::text
  and exists (
    select 1 from public.order_chats c where c.id::text=(storage.foldername(name))[1]
    and auth.uid() in (c.editor_id,c.employer_id)
    and (
      (c.profession_id in ('programmer','web-developer','game-developer') and lower(split_part(name,'.',-1))=any(array[
        'js','mjs','cjs','ts','jsx','tsx','html','htm','css','scss','sass','less','json','py','java','c','h','cpp','hpp',
        'cc','cs','php','rb','go','rs','sql','xml','md','txt','sh','bat','ps1','vue','svelte','astro','yaml','yml',
        'toml','ini','kt','swift','dart','lua','r','ipynb'
      ]))
      or
      (c.profession_id not in ('programmer','web-developer','game-developer') and lower(split_part(name,'.',-1))=any(array[
        'jpg','jpeg','png','webp','gif','svg','pdf','psd','ai','eps','fig','sketch','xd','mp4','mov','webm','m4v',
        'aep','prproj','blend','wav','mp3','ogg','ttf','otf','woff','woff2','txt'
      ]))
    )
  )
);
drop policy if exists "Order chat participants can read files" on storage.objects;
create policy "Order chat participants can read files" on storage.objects for select to authenticated
using (bucket_id='order-chat-files' and exists (
  select 1 from public.order_chats c where c.id::text=(storage.foldername(name))[1] and auth.uid() in (c.editor_id,c.employer_id)
));
drop policy if exists "Order chat uploaders can delete own files" on storage.objects;
create policy "Order chat uploaders can delete own files" on storage.objects for delete to authenticated
using (bucket_id='order-chat-files' and (storage.foldername(name))[2]=(select auth.uid())::text and exists (
  select 1 from public.order_chats c where c.id::text=(storage.foldername(name))[1] and auth.uid() in (c.editor_id,c.employer_id)
));

drop policy if exists "Order chat participants can receive realtime" on realtime.messages;
create policy "Order chat participants can receive realtime" on realtime.messages for select to authenticated
using (extension in ('broadcast','presence') and exists (
  select 1 from public.order_chats c where ('order-chat:'||c.id::text)=(select realtime.topic()) and auth.uid() in (c.editor_id,c.employer_id)
));
drop policy if exists "Order chat participants can publish realtime" on realtime.messages;
create policy "Order chat participants can publish realtime" on realtime.messages for insert to authenticated
with check (extension in ('broadcast','presence') and exists (
  select 1 from public.order_chats c where ('order-chat:'||c.id::text)=(select realtime.topic()) and auth.uid() in (c.editor_id,c.employer_id)
));

do $$
begin
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='order_chat_messages') then
    alter publication supabase_realtime add table public.order_chat_messages;
  end if;
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='order_chats') then
    alter publication supabase_realtime add table public.order_chats;
  end if;
end $$;
