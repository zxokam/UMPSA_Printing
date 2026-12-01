# RLS policy reference

The **authoritative** Row Level Security policy source is
`database/supabase/migrations/` (same files that create the tables). This
folder holds optional human-readable policy documentation only. Never define
policies in two places — edit the migrations and re-derive docs from them.
