-- Wall: posts table, row level security, realtime and photo storage.
-- Run this once in the Supabase SQL editor (or apply it as a migration).

-- 1. Posts table -------------------------------------------------------------
create table if not exists public.posts (
  id          uuid primary key default gen_random_uuid(),
  author_name text not null default 'Anonymous'
              check (char_length(btrim(author_name)) between 1 and 50),
  message     text not null default ''
              check (char_length(message) <= 280),
  image_url   text,
  created_at  timestamptz not null default now(),
  -- a post needs some text, a photo, or both
  constraint posts_has_content check (char_length(btrim(message)) > 0 or image_url is not null)
);

create index if not exists posts_created_at_idx on public.posts (created_at desc);

-- 2. Row level security: anyone can read and write on the wall, nobody can
--    edit or delete through the public key (do that from the dashboard).
alter table public.posts enable row level security;

drop policy if exists "Anyone can read posts" on public.posts;
create policy "Anyone can read posts"
  on public.posts for select
  to anon, authenticated
  using (true);

drop policy if exists "Anyone can create posts" on public.posts;
create policy "Anyone can create posts"
  on public.posts for insert
  to anon, authenticated
  with check (
    char_length(btrim(author_name)) between 1 and 50
    and char_length(message) <= 280
  );

-- 3. Realtime: broadcast inserts/deletes so the feed updates without a refresh.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'posts'
  ) then
    alter publication supabase_realtime add table public.posts;
  end if;
end $$;

-- 4. Storage bucket for photo uploads (public read, 5 MB images only).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('post-images', 'post-images', true, 5242880,
        array['image/jpeg', 'image/png', 'image/gif', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Uploads only need INSERT. Photos are read through the bucket's public URLs,
-- so there is deliberately no SELECT policy (that would let anyone list files).
drop policy if exists "Anyone can upload wall photos" on storage.objects;
create policy "Anyone can upload wall photos"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'post-images');
