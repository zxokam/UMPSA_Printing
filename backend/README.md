# Backend

UMPSA Printing uses **Supabase as the backend** — there is no separate Express,
FastAPI or custom server here.

## Where the backend actually lives

| Concern | Location |
|---|---|
| Database tables, RLS policies, SQL functions | `database/supabase/migrations/` |
| Privileged / server-side logic (Edge Functions, if added later) | `database/supabase/functions/` |
| Storage buckets (documents, location images) | Supabase Storage, created by migrations |
| Browser-side API wrappers the frontend calls | `frontend/src/services/` |

## Rules

1. Do **not** put browser code here. Anything running in the browser belongs in
   `frontend/src/services/`.
2. Do **not** duplicate Edge Function implementations here — they must stay in
   `database/supabase/functions/` so the Supabase CLI can deploy them.
3. Never expose service-role keys or database passwords to the frontend. The
   frontend only ever uses the anon key; Row Level Security is the real
   authorization layer.

If privileged server-side logic is ever needed (e.g. cron jobs, webhook
handlers), add it as a Supabase Edge Function under
`database/supabase/functions/<name>/` and document it here.
