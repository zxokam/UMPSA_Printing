# Figma Integration Guide

How to turn your Figma designs into code with the least friction. The app was
restructured so each screen is independently editable — changing one page can
never affect another.

## The three layers you will touch

| Layer | Where | What changes |
|---|---|---|
| Design tokens | `frontend/src/styles/variables.css` | colours, fonts, sizes, spacing, radii, shadows — change once, applies everywhere |
| Page styles | `frontend/src/pages/<role>/<Page>/<Page>.css` | per-page layout; scoped BEM class names (`.student-upload__personal`) so pages never collide |
| Component styles | `frontend/src/components/<Name>/<Name>.css` | shared pieces (buttons, cards, modals) used by several pages |

## Per-page cheat sheet

| Page | Component file | Stylesheet |
|---|---|---|
| Login | `pages/auth/Login/Login.jsx` | `Login.css` |
| Register | `pages/auth/Register/Register.jsx` | `Register.css` |
| Forgot password | `pages/auth/ForgotPassword/ForgotPassword.jsx` | `ForgotPassword.css` |
| Student main | `pages/student/Main/StudentMain.jsx` | `StudentMain.css` |
| Student new print | `pages/student/Upload/StudentUpload.jsx` | `StudentUpload.css` |
| Student profile | `pages/student/Profile/StudentProfile.jsx` | `StudentProfile.css` |
| Faculty main (queue) | `pages/staff/faculty/Main/FacultyMain.jsx` | `FacultyMain.css` |
| Faculty profile | `pages/staff/faculty/Profile/FacultyProfile.jsx` | `FacultyProfile.css` |
| Personal main | `pages/staff/personal/Main/PersonalMain.jsx` | `PersonalMain.css` |
| Personal profile | `pages/staff/personal/Profile/PersonalProfile.jsx` | `PersonalProfile.css` |
| Admin main | `pages/admin/Main/AdminMain.jsx` | `AdminMain.css` |
| Admin locations | `pages/admin/Location/AdminLocation.jsx` | `AdminLocation.css` |
| Admin users | `pages/admin/Users/AdminUsers.jsx` | `AdminUsers.css` |
| Admin profile | `pages/admin/Profile/AdminProfile.jsx` | `AdminProfile.css` |

Shared chrome (bottom nav per role) lives in `frontend/src/layouts/` +
`components/BottomNavigation/`.

## Workflow for a new design

1. **Tokens first.** Export Figma color/typography/spacing values into
   `frontend/src/styles/variables.css` (`--color-*`, `--font-*`, `--space-*`,
   `--radius-*`, `--shadow-*`). Most of the redesign lands here.
2. **Page layout.** Adjust the page's own `.css` — class names are already
   scoped, so edits stay local to that page.
3. **Shared components.** If a card/button/modal changed shape, edit that
   component's folder once — never copy it into a page.
4. **Keep structure intact.** Reorganize JSX inside the page freely, but keep
   all Supabase calls in `frontend/src/services/` so pages stay purely visual.

## Assets

- Put Figma exports (mockups, marked pickup-location images, icons, logos)
  under the root `assets/` folders: `assets/figma/`, `assets/location-images/`,
  `assets/icons/`, `assets/logos/`.
- For images the app **builds and bundles**: drop them in
  `frontend/src/assets/` (or `frontend/public/`) and import/reference them so
  Vite resolves them.
- **Location images shown in the app are not static files** — administrators
  upload them via Admin → Location into the Supabase `location-images` bucket.
  Your `assets/location-images/` versions are the source files to upload there.
- No Google Maps/GPS: location imagery is uploaded images only.

## Recommended Figma export settings

- Export icons/logos as SVG (or PNG @2x) into `assets/icons/` / `assets/logos/`.
- Export marked location images as PNG/JPEG ≤ 10 MB (the app's upload limit).
- Name exports to match component names (e.g. `StudentUpload@2x.png`) so the
  mapping to page folders stays obvious.
