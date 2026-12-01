-- UMPSA Printing migration 002
-- Fields supporting role-specific staff pages, registration requests,
-- account deactivation and personal-provider service information.

alter table public.profiles
  add column if not exists whatsapp_number text,
  add column if not exists is_active boolean not null default true;

alter table public.printing_stations
  add column if not exists service_info text,
  add column if not exists operating_hours text,
  add column if not exists printer_details text;

-- Public registration requests reviewed by administrators.
create table if not exists public.registration_requests (
  id uuid primary key default gen_random_uuid(),
  username text not null,
  full_name text,
  whatsapp_number text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

alter table public.registration_requests enable row level security;

create policy "anyone can submit registration request" on public.registration_requests
  for insert with check (true);
create policy "admins review registration requests" on public.registration_requests
  for select using (public.is_admin());
create policy "admins manage registration requests" on public.registration_requests
  for update using (public.is_admin()) with check (public.is_admin());

-- Deactivated accounts cannot sign in to protected data.
create policy "active profiles readable" on public.profiles
  for select using (
    id = auth.uid() or (public.is_admin() and is_active)
  );
