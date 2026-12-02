# Setup Guide

## Prerequisites

- Node.js 18+ and npm
- A Supabase project (free tier is fine)

## 1. Install dependencies

From the project root (npm workspaces installs the frontend automatically):

```bash
npm install
```

## 2. Configure environment variables

```bash
cp frontend/.env.example frontend/.env
```

Fill in from **Supabase Dashboard → Project Settings → API**:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Only the URL and **anon** key go here — they are public by design and data is
protected by Row Level Security. Never place a service-role key in any
frontend file.

## 3. Set up the database

Run the migrations in order in the Supabase **SQL Editor** (or with the
Supabase CLI using `database/supabase` as the working directory):

1. `database/supabase/migrations/001_locations_and_stations.sql`
   — tables (`profiles`, `locations`, `printing_stations`, `print_documents`),
   RLS policies, the `location-images` bucket, `is_admin()` / `is_staff()`.
2. `database/supabase/migrations/002_role_pages_and_registration.sql`
   — staff station fields, `registration_requests`, extra policies.

CLI equivalent:

```bash
cd database/supabase
supabase link --project-ref <your-project-ref>
supabase db push
```

## 4. Run locally

```bash
npm run dev        # from root — forwards to frontend
# or: cd frontend && npm run dev
```

Open the printed localhost URL. Production build:

```bash
npm run build      # outputs frontend/dist
npm run preview    # serve the built app locally
```

## 5. Accounts

Sign in with a username OR the real registered email. Registration creates a
real auth account immediately (student role, no approval). Passwords are
managed by Supabase Auth; password reset emails go to the registered address.
Legacy `@umpsa-printing.local` accounts keep working through the resolver
fallback; admins can run `select public.backfill_recovery_email();` once to
stamp real emails into profiles. Assign roles (`student` / `staff` / `admin`) in the
`profiles` table or via Admin → Users. Faculty vs personal staff is
`printing_stations.station_type`.

## Storage buckets

- `location-images` — public, admin-managed thumbnails and pickup images
  (PNG/JPEG/WebP, 10 MB limit enforced in the UI).
- `student-documents` — private, per-student faculty printing uploads.
