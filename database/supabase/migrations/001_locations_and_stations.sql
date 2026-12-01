-- UMPSA Printing schema
-- No latitude/longitude or external map fields: location imagery is
-- manually designed (Figma) and uploaded as images only.

-- ============ Profiles ============
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  password_updated_at timestamptz,
  role text not null default 'student' check (role in ('student','staff','admin')),
  full_name text,
  created_at timestamptz not null default now()
);

-- ============ Locations ============
create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  building_name text,
  hostel_block text,
  tower text,
  floor text,
  thumbnail_path text,          -- small card image (nullable: create first, upload later)
  location_image_path text,     -- full pickup/collection map image (nullable)
  collection_instructions text,
  faculty_printing_enabled boolean not null default true,
  personal_printing_enabled boolean not null default true,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============ Printing stations ============
-- Faculty printing stations: managed by admins / authorized station managers.
-- Personal printing providers: submit proposed pickup info, admin approves.
create table if not exists public.printing_stations (
  id uuid primary key default gen_random_uuid(),
  location_id uuid references public.locations(id) on delete cascade,
  owner_id uuid references public.profiles(id) on delete set null,
  name text not null,
  station_type text not null default 'faculty' check (station_type in ('faculty','personal')),
  building_name text,
  hostel_block text,
  tower text,
  floor text,
  pickup_image_path text,            -- provider-specific pickup image (nullable)
  pickup_instructions text,
  approved_collection_point text,
  whatsapp_number text,              -- personal providers: Click-to-Chat contact
  pickup_submission_status text not null default 'approved'
    check (pickup_submission_status in ('pending','approved','rejected')),
  is_approved boolean not null default false,
  is_available boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============ Faculty print documents (uploads allowed for faculty only) ============
create table if not exists public.print_documents (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.profiles(id) on delete cascade,
  station_id uuid references public.printing_stations(id) on delete cascade,
  storage_path text not null,
  file_name text not null,
  status text not null default 'submitted' check (status in ('submitted','printing','ready','collected')),
  created_at timestamptz not null default now()
);

-- Personal printing must not store documents or history; contact is via WhatsApp Click-to-Chat only.

-- ============ Row level security ============
alter table public.profiles enable row level security;
alter table public.locations enable row level security;
alter table public.printing_stations enable row level security;
alter table public.print_documents enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable security definer as $$
  select exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin');
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer as $$
  select exists(select 1 from public.profiles p where p.id = auth.uid() and p.role in ('staff','admin'));
$$;

-- Profiles
create policy "read own profile" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "update own profile" on public.profiles
  for update using (id = auth.uid() or public.is_admin());

-- Locations: readable by all authenticated users, writable by admins only
create policy "read locations" on public.locations
  for select using (auth.uid() is not null and not is_archived);
create policy "admin write locations" on public.locations
  for all using (public.is_admin()) with check (public.is_admin());

-- Printing stations
create policy "read approved stations" on public.printing_stations
  for select using (
    auth.uid() is not null
    and (is_approved and pickup_submission_status = 'approved'
         or owner_id = auth.uid()
         or public.is_admin())
  );
create policy "admin manage stations" on public.printing_stations
  for all using (public.is_admin()) with check (public.is_admin());
create policy "owner update own station" on public.printing_stations
  for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- Print documents: student sees own, station owner sees their station's docs
create policy "read own docs" on public.print_documents
  for select using (
    student_id = auth.uid()
    or public.is_admin()
    or exists(select 1 from public.printing_stations s where s.id = station_id and s.owner_id = auth.uid())
  );
create policy "student insert docs" on public.print_documents
  for insert with check (student_id = auth.uid());

-- ============ Storage: dedicated location-images bucket ============
-- Kept separate from private student document storage.
insert into storage.buckets (id, name, public)
values ('location-images', 'location-images', true)
on conflict (id) do nothing;

create policy "public read location images" on storage.objects
  for select using (bucket_id = 'location-images');

create policy "admins manage location images" on storage.objects
  for all using (
    bucket_id = 'location-images' and public.is_admin()
  ) with check (bucket_id = 'location-images' and public.is_admin());
