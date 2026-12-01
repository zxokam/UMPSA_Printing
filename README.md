# UMPSA Printing

Campus printing service for UMPSA. React + Vite + Supabase, vanilla CSS, no map services.

See **PROJECT_STRUCTURE.md** for the full folder map and which file controls each feature.

## Location images

Campus maps, building images, hostel layouts and pickup location illustrations are
designed externally (Figma) by the project owner and uploaded through the website.
The app only displays uploaded images — no map services, no coordinates, no GPS.

Until the final designs are uploaded, clearly labelled neutral placeholders are shown.
Administrators replace placeholders via **Admin → Location** without touching source code.

## Setup

1. Create a Supabase project.
2. Run `supabase/migrations/001_locations_and_stations.sql` then
   `002_role_pages_and_registration.sql` in the SQL editor (tables, RLS policies,
   the `location-images` and `student-documents` buckets).
3. Copy `.env.example` to `.env` and fill in the Supabase URL and anon key.
4. `npm install && npm run dev`

## Accounts

Username-and-password sign in. A username `ali` maps to the auth email
`ali@umpsa-printing.local`; set the password for that email in Supabase Auth.
Assign roles (`student` / `staff` / `admin`) in the `profiles` table or via
Admin → Users. Faculty vs personal staff is `printing_stations.station_type`.

## Storage buckets

- `location-images` — public, admin-managed thumbnails and pickup images (PNG/JPEG/WebP).
- `student-documents` — private, per-student faculty printing uploads.

Personal printing uses free WhatsApp Click-to-Chat: no document uploads, no history.

## Development skills

Project conventions live in `.agents/skills/umpsa-printing-*` (architecture, frontend,
supabase, security, ui-design, testing). Read them before adding pages or touching
the database.
