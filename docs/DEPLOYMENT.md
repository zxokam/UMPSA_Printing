# Deployment Guide

## Frontend on Vercel

The repo root contains `vercel.json`:

```json
{
  "rootDirectory": "frontend",
  "buildCommand": "npm run build",
  "outputDirectory": "dist"
}
```

1. Push the repository to GitHub (or import the existing repo).
2. In Vercel: **Add New → Project** → select the repo.
3. Framework preset **Vite**; Vercel picks up `vercel.json` and builds inside
   `frontend/`, outputting `frontend/dist`.
4. Set environment variables on the Vercel project (Production + Preview):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   Both are public values; RLS protects the data. Never add a service-role key.
5. Deploy. Every push to the production branch redeploys.

Local production check before pushing:

```bash
npm run build && npm run preview
```

## Supabase infrastructure

Work from the `database/supabase` directory (standard Supabase CLI layout):

```bash
cd database/supabase
supabase login
supabase link --project-ref <project-ref>
supabase db push          # apply migrations in order
supabase functions deploy # only if Edge Functions exist under functions/
```

Rules:

- All schema and RLS changes go through **new numbered migrations** in
  `database/supabase/migrations/`. Never edit an already-applied migration.
- Existing production records are never reset or deleted.
- `database/schema/` and `database/policies/` hold documentation only —
  never executable SQL in two places.

## Environment checklist

| Where | File | Keys |
|---|---|---|
| Local dev | `frontend/.env` | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` |
| Vercel | Project settings → Environment Variables | same two keys |
| Supabase | Dashboard → Settings → API | copy URL + anon key from here |
