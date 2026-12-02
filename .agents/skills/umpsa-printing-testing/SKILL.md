---
name: umpsa-printing-testing
description: "UMPSA Printing verification checklist. Use after any change before declaring done."
---

# UMPSA Printing Verification Checklist

Run after every major modification; fix errors before moving on:

1. `npm run build` — must succeed; fix all import/resolution errors first.
2. Check every import path after moving files (page depth differs by role folder).
3. Auth: login works with username AND with the real registered email;
   logout works; password reset sends to the real email and the reset page
   (App handles `#...type=recovery`) sets a new password.
4. Roles: student → StudentLayout, staff → StaffLayout (faculty/personal by station_type),
   admin → AdminLayout (Main, Location, Users, Profile).
5. Student flow: location carousel → providers → pickup image (fullscreen, aspect ratio kept)
   → WhatsApp link for personal providers.
6. Faculty: upload → queue card status transitions (printing/ready/collected).
7. Admin: location CRUD + image upload/replace/remove; pending pickup submissions approve/reject.
8. No Google Maps references, no lat/lng, no hardcoded locations/image paths in components.
9. No browser console errors on any page (run `npm run dev` and click through).
