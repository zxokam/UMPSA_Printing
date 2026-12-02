-- UMPSA Printing migration 004
-- Direct student signup + staff application workflow + account mode switching.
-- Non-destructive: existing profiles, documents, stations, registrations preserved.

-- ============ 1. Account mode (student vs staff view for one account) ============
alter table public.profiles
  add column if not exists active_mode text not null default 'student'
    check (active_mode in ('student','staff'));

-- ============ 2. Staff applications ============
create table if not exists public.staff_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  staff_type text not null check (staff_type in ('faculty','personal')),
  whatsapp_number text not null,
  -- faculty application fields
  assigned_faculty text,
  preferred_station text,
  -- personal application fields
  service_name text,
  preferred_location_ids uuid[] default '{}',
  -- shared
  reason text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  rejection_reason text,
  reviewed_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  unique (user_id, staff_type)
);

alter table public.staff_applications enable row level security;

create policy "users read own applications" on public.staff_applications
  for select using (user_id = auth.uid() or public.is_admin());
create policy "users submit applications" on public.staff_applications
  for insert with check (
    user_id = auth.uid()
    -- only real students may apply, and only while no application is pending/approved
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'student'
    )
    and not exists (
      select 1 from public.staff_applications a
      where a.user_id = auth.uid() and a.status in ('pending','approved')
    )
  );
create policy "admins review applications" on public.staff_applications
  for update using (public.is_admin()) with check (public.is_admin());

-- ============ 3. Trusted default-role signup: handle_new_user trigger ============
-- New auth users ALWAYS become students server-side; clients cannot inject a role.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, username, role, full_name)
  values (
    new.id,
    new.raw_user_meta_data ->> 'username',
    'student',
    new.raw_user_meta_data ->> 'full_name'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Allow INSERT only through the trigger (security definer), never directly:
-- profiles insert stays closed to clients by default (no insert policy exists).
-- Also allow users to read/update only their own row (tightens 001/002):
drop policy if exists "read own profile" on public.profiles;
drop policy if exists "update own profile" on public.profiles;
drop policy if exists "active profiles readable" on public.profiles;
create policy "read own profile" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "update own profile" on public.profiles
  for update using (id = auth.uid()) with check (
    -- users can edit their own info but can NEVER change role or elevate mode:
    id = auth.uid()
    and role = (select p.role from public.profiles p where p.id = auth.uid())
    and active_mode = (select p.active_mode from public.profiles p where p.id = auth.uid())
  );
create policy "admins manage profiles" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());

-- ============ 4. Server-side account mode switching ============
-- Students toggle their own view; the guard ensures only approved staff may
-- choose 'staff' mode, computed from role + an approved application/station.
create or replace function public.set_account_mode(new_mode text)
returns void
language plpgsql
security definer set search_path = public
as $$
declare
  user_role text;
  has_station boolean;
begin
  select role into user_role from public.profiles where id = auth.uid();
  if user_role is null then
    raise exception 'not signed in';
  end if;

  if new_mode = 'staff' then
    -- Admins may enter staff view; students may never.
    if user_role = 'admin' then
      update public.profiles set active_mode = 'staff' where id = auth.uid();
      return;
    end if;
    if user_role <> 'staff' then
      raise exception 'only approved staff can switch to staff mode';
    end if;
    select exists (
      select 1 from public.printing_stations s
      where s.owner_id = auth.uid() and s.is_approved = true
    ) into has_station;
    if not has_station then
      raise exception 'no approved printing station';
    end if;
  end if;

  update public.profiles set active_mode = new_mode where id = auth.uid();
end;
$$;

-- ============ 5. Application approval RPC (trusted backend, admin-only) ============
create or replace function public.approve_staff_application(
  application_id uuid,
  station_name text,
  location_id uuid
)
returns void
language plpgsql
security definer set search_path = public
as $$
declare
  app public.staff_applications;
begin
  if not public.is_admin() then
    raise exception 'admins only';
  end if;

  select * into app from public.staff_applications
  where id = application_id and status = 'pending';
  if app is null then
    raise exception 'application not found or not pending';
  end if;

  -- Promote the user to staff and reset their mode to student view.
  update public.profiles set role = 'staff', active_mode = 'student'
  where id = app.user_id;

  -- Create the printing station for the new staff member.
  insert into public.printing_stations (owner_id, name, station_type, location_id, is_approved, is_available)
  values (
    app.user_id,
    coalesce(station_name, app.service_name, app.preferred_station, 'Printing station'),
    app.staff_type,
    location_id,
    true,
    true
  );

  update public.staff_applications
  set status = 'approved', reviewed_at = now(), reviewed_by = auth.uid()
  where id = application_id;
end;
$$;

create or replace function public.reject_staff_application(
  application_id uuid,
  reason text
)
returns void
security definer set search_path = public
language plpgsql
as $$
begin
  if not public.is_admin() then
    raise exception 'admins only';
  end if;
  update public.staff_applications
  set status = 'rejected', rejection_reason = reason,
      reviewed_at = now(), reviewed_by = auth.uid()
  where id = application_id and status = 'pending';
end;
$$;

-- Revoke staff access: demote back to student, keep their student history.
create or replace function public.revoke_staff_access(user_id uuid)
returns void
security definer set search_path = public
language plpgsql
as $$
begin
  if not public.is_admin() then
    raise exception 'admins only';
  end if;
  update public.profiles set role = 'student', active_mode = 'student' where id = user_id;
  update public.printing_stations set is_approved = false where owner_id = user_id;
  update public.staff_applications
  set status = 'rejected', rejection_reason = 'Staff access revoked by administrator', reviewed_at = now()
  where user_id = user_id and status = 'approved';
end;
$$;
