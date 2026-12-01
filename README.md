# UMPSA Printing

Campus printing service for UMPSA. React + Vite + Supabase, vanilla CSS,
username-and-password auth, no map services.

## Project structure

```
frontend/    React app (src/, public/, index.html, vite.config.js, package.json)
backend/     README explaining the Supabase-as-backend boundary (no custom server)
assets/      original design resources (images, location-images, icons, fonts, logos, figma)
database/    supabase/ (migrations, future functions) + schema/ + policies/ doc extracts
docs/        PROJECT_STRUCTURE, SETUP_GUIDE, DATABASE_SCHEMA, USER_ROLES,
             SKILLS_USED, DEPLOYMENT, FIGMA_GUIDE
```

Full file map and "which file controls what" table: **docs/PROJECT_STRUCTURE.md**.

## Quick start

```bash
npm install       # from root (npm workspaces installs frontend/)
cp frontend/.env.example frontend/.env   # then fill in Supabase URL + anon key
npm run dev       # dev server
npm run build     # production build → frontend/dist
npm run preview   # serve the production build
```

Database setup and account configuration: **docs/SETUP_GUIDE.md**.

## Feature map

- Student: locations → providers → pickup info; New Print (faculty upload with
  stacked document cards + previews, or personal WhatsApp contact); Profile.
- Faculty staff: printing queue (stacked cards, previews, downloads, status
  updates) scoped to their station; Profile with station settings.
- Personal staff: service info, availability, pickup details; students contact
  them via WhatsApp Click-to-Chat (documents attached manually; no uploads,
  no dashboard, no history).
- Admin: statistics, location CRUD with custom images (Supabase Storage),
  station management, staff approval/role management, user deactivation.

Roles: `student` / `staff` / `admin` in `profiles.role`; faculty vs personal
staff is `printing_stations.station_type`. See **docs/USER_ROLES.md**.

## Security

Only the Supabase URL and anon key live in the frontend; Row Level Security is
the real authorization layer. Never put service-role keys in frontend files.

## Development skills

Project conventions live in `.agents/skills/umpsa-printing-*` (architecture,
frontend, supabase, security, ui-design, testing). Skills actually used are
documented in **docs/SKILLS_USED.md**.
