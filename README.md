# Wall — a Facebook-style wall

A profile wall inspired by the 2008 Facebook Wall, built with **Next.js (React 19)**, **Tailwind CSS** and **Supabase**.
Visitors type a message, press **Share**, and the post shows up at the top of the feed for everyone,
live, without a page refresh.

## Features

- **Share a post**: name + message (max **280 characters**, with a live counter). `Ctrl/Cmd + Enter` also shares.
- **Saved in Supabase**: every post is a row in the `posts` table.
- **Newest first**: the feed loads the latest 50 posts on the server, so a refresh always shows the current wall; **Older posts** loads the next 50.
- **Realtime**: new posts (and deleted ones) appear instantly in every open browser through Supabase Realtime. A small *Live* indicator shows the connection.
- **Photo upload** (bonus): attach a JPG/PNG/GIF/WebP up to 5 MB; it is stored in the `post-images` Supabase Storage bucket.
- Clean, modern take on the 2008 wall mockup: blue top bar with a Live badge, profile photo, *Information* box, dashed composer, drag & drop photo area, soft highlight on new posts. Works on mobile.

## Tech

| Layer    | Choice                                                   |
| -------- | -------------------------------------------------------- |
| Frontend | Next.js 16 App Router, React 19, TypeScript, Tailwind v4 |
| Database | Supabase Postgres (`posts` table, Row Level Security)    |
| Live feed| Supabase Realtime (`postgres_changes`)                   |
| Photos   | Supabase Storage (`post-images` public bucket)           |
| Hosting  | Vercel                                                   |

## Database

One table, `public.posts`:

| column        | type          | notes                                  |
| ------------- | ------------- | -------------------------------------- |
| `id`          | `uuid`        | primary key, `gen_random_uuid()`       |
| `author_name` | `text`        | 1-50 characters, default `Anonymous`   |
| `message`     | `text`        | up to 280 characters                   |
| `image_url`   | `text`        | optional public URL of an uploaded photo |
| `created_at`  | `timestamptz` | default `now()`                        |

The full setup (table, RLS policies, realtime publication, storage bucket and policies) is in
[`supabase/migrations/20261127000000_create_posts.sql`](supabase/migrations/20261127000000_create_posts.sql).

## Run it locally

1. **Create a Supabase project** at [supabase.com](https://supabase.com/dashboard).
2. Open **SQL Editor**, paste the contents of `supabase/migrations/20261127000000_create_posts.sql` and run it.
   This creates the `posts` table, turns on Realtime for it and creates the `post-images` bucket.
3. Copy your keys from **Project Settings → API** (or the **Connect** button):
   ```bash
   cp .env.example .env.local
   # then fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
   ```
4. Install and start:
   ```bash
   npm install
   npm run dev
   ```
   Open http://localhost:3000.

## Deploy on Vercel

1. Push this repo to GitHub and **Import** it on [vercel.com/new](https://vercel.com/new).
2. Add the two environment variables `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Click **Deploy** and use the production URL (`https://<project>.vercel.app`).

## Make it yours

Edit [`src/lib/profile.ts`](src/lib/profile.ts) to change the wall owner's name, *Information* fields and photo.
The photo is `public/profile.jpg`: replace that file (a portrait, 4:5 image fits best) or point `photo` at another file in `public/`.

## Project structure

```
src/
  app/
    page.tsx            # page layout; streams the latest posts from the server
    layout.tsx          # metadata, Inter font
    globals.css         # Tailwind, new-post highlight
  components/
    ProfileSidebar.tsx  # owner photo, name and Information
    Wall.tsx            # feed state, realtime subscription, "Load older posts"
    Composer.tsx        # name, message, 280 counter, drag & drop photo, Share
    PostItem.tsx        # one wall post with compact relative time
    LiveBadge.tsx       # realtime status in the header
    ErrorAlert.tsx, WallSkeleton.tsx
  lib/
    supabase.ts         # typed Supabase client (browser singleton / server per request)
    posts.ts            # fetch, create (with photo upload), merge and sort posts
    database.types.ts   # types generated from the Supabase schema
    constants.ts        # limits, bucket name, page size
    hooks.ts            # useNow, useStoredName, useObjectUrl
    liveStatus.ts       # shared realtime status store
    profile.ts          # wall owner's info
supabase/migrations/    # SQL for table, RLS, realtime and storage
```
