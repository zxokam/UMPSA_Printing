-- UMPSA Printing migration 005
-- Real-email authentication: remove the artificial @umpsa-printing.local
-- domain, store username separately, add secure username→email resolution
-- for login, and a safe backfill path for legacy local-domain accounts.
-- Non-destructive: existing accounts, IDs, documents and roles preserved.

-- ============ 1. Store the real recovery/contact email on the profile ============
alter table public.profiles
  add column if not exists recovery_email text;

-- ============ 2. Secure username → auth-email resolution ============
-- Clients send a username (or an email) and receive ONLY the mapped auth
-- email for that exact account — never a list of registered emails.
-- Security notes:
--   * rate limiting should be enabled at the API gateway level (Supabase
--     applies default rate limits on auth endpoints; add a cron-based
--     throttle if abuse is observed).
--   * the function reveals nothing about whether a username exists beyond
--     returning null, and login itself leaks only the standard
--     "invalid credentials" error.
create or replace function public.resolve_login_email(identifier text)
returns text
language sql
security definer set search_path = public
stable
as $$
  select case
    -- already an email: pass through unchanged
    when identifier like '%@%.%' then lower(identifier)
    -- username: map to the stored auth email via profiles.recovery_email,
    -- falling back to the legacy local-domain convention for old accounts
    else (
      select coalesce(p.recovery_email, u.email)
      from public.profiles p
      join auth.users u on u.id = p.id
      where lower(p.username) = lower(identifier)
      limit 1
    )
  end
$$;

-- ============ 3. Trusted signup trigger keeps assigning Student safely ============
-- Now also stores the real contact email (metadata is user-controlled, so
-- the role assignment must NEVER depend on it — role is hardcoded 'student').
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, username, role, full_name, recovery_email)
  values (
    new.id,
    new.raw_user_meta_data ->> 'username',
    'student',
    new.raw_user_meta_data ->> 'full_name',
    coalesce(
      nullif(new.raw_user_meta_data ->> 'recovery_email', ''),
      new.email
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- ============ 4. Legacy account backfill helper (admin-only RPC) ============
-- One-time migration aid: admins call this per user (or iterate) to stamp
-- the real email from auth.users into profiles.recovery_email so username
-- login resolves correctly for accounts created before this change.
-- It does NOT change auth.users emails — that must be done per-account in
-- Supabase Auth (or by the user via password reset), never in bulk SQL.
create or replace function public.backfill_recovery_email()
returns integer
language plpgsql
security definer set search_path = public
as $$
declare
  updated integer;
begin
  if not public.is_admin() then
    raise exception 'admins only';
  end if;
  with moved as (
    update public.profiles p
    set recovery_email = u.email
    from auth.users u
    where p.id = u.id
      and p.recovery_email is null
      and u.email not like '%@umpsa-printing.local'
    returning 1
  )
  select count(*) into updated from moved;
  return updated;
end;
$$;

-- Grant execute on the new functions to authenticated users.
grant execute on function public.resolve_login_email(text) to anon, authenticated;
grant execute on function public.backfill_recovery_email() to authenticated;
