-- UMPSA Printing migration 003
-- Registration requests carry the applicant's recovery email so the
-- administrator can create the auth account with the right address.

alter table public.registration_requests
  add column if not exists recovery_email text;
