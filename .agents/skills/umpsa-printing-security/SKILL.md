---
name: umpsa-printing-security
description: "UMPSA Printing security rules. Use when touching auth, roles, RLS, or storage access."
---

# UMPSA Printing Security Rules

- Username-and-password login: users sign in with their username OR their
  real registered email. Usernames resolve to auth emails only through the
  `resolve_login_email` RPC (migration 005) — never construct emails
  client-side; the synthetic `@umpsa-printing.local` domain is retired.
- Frontend route guards (`routes/ProtectedRoute.jsx`) are convenience only — real
  authorization must always be enforced by RLS policies; never weaken RLS for
  development convenience.
- Only admins (RLS `is_admin()`) can write locations, stations, roles, and upload
  location images. Faculty station images are managed by admins or the station owner.
- Personal providers may submit pickup info/images but changes stay invisible to
  students until an admin approves (`pickup_submission_status = 'approved'`).
- Protect private hostel room information: publish only approved collection points,
  never room numbers.
- Student documents are private (signed URLs, per-student folder prefix, no public bucket).
