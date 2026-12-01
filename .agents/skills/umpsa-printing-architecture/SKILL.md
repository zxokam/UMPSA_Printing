---
name: umpsa-printing-architecture
description: "UMPSA Printing folder layout and structure rules. Use when adding pages, components or services to this project."
---

# UMPSA Printing Architecture

Folder map (each page = its own folder with JSX + CSS; each component = its own folder):

- `src/pages/auth/{Login,Register,ForgotPassword}/` — sign-in screens.
- `src/pages/student/{Main,Upload,Profile}/` — Main (locations/providers), Upload (New Print), Profile.
- `src/pages/staff/faculty/{Main,Profile}/` — faculty queue and station settings.
- `src/pages/staff/personal/{Main,Profile}/` — service info and pickup details (no uploads/history).
- `src/pages/admin/{Main,Location,Users,Profile}/` — overview, locations, users, admin profile.
- `src/components/<Name>/<Name>.jsx|.css` — reusable UI only; no Supabase calls except via services.
- `src/services/` — all Supabase queries live here, never inside pages:
  `supabase.js` (client + buckets), `authService`, `userService`, `locationService`,
  `orderService`, `staffService`, `storageService`, `whatsappService`.
- `src/contexts/AuthContext.jsx`, `src/hooks/` — session/profile state; page state stays in pages.
- `src/layouts/` — `StudentLayout`, `StaffLayout`, `AdminLayout` share `RoleLayout` (bottom nav).
- `src/routes/` — `AppRoutes.jsx` (role → layout), `ProtectedRoute.jsx` (frontend guard; RLS is the real enforcement).
- `src/styles/` — `variables.css` (design tokens), `reset.css`, `global.css` (shared classes).

Rules:
- App.jsx = providers + routing only. main.jsx = mount only.
- Roles are `student` | `staff` | `admin` in `profiles.role`; faculty vs personal staff is
  `printing_stations.station_type`.
- No Google Maps, coordinates, or map libraries — location imagery is uploaded images only.
- Do not hardcode locations or image paths in components; they come from Supabase.
