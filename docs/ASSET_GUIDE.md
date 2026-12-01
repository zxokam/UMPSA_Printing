# ASSET_GUIDE — UMPSA Printing Visual Assets

All UI assets live in `frontend/src/assets/`, imported through the central
registry `frontend/src/assets/assets.js`. **Replace any file using the same
filename and format — no code changes needed.** No Base64, no external image
URLs; everything is a real file in this folder bundled by Vite.

## Folder purposes and where each asset appears

| Folder | Purpose | Appears on |
|---|---|---|
| `branding/` | Logos and university branding | Login header (`umpsa-logo.svg`), future nav/footer (`umpsa-logo-mark.svg`) |
| `login/` | Login/registration graphics | `login-graphic.svg` reserved for the auth card side panel |
| `icons/` | Custom app icons (optional) | Not used yet — the app ships with Lucide icons; drop SVGs here and import them in `assets.js` to override |
| `backgrounds/` | Background images (if any) | Not used yet — keep the design minimal per project rules |
| `illustrations/` | General illustrations | Not used yet |
| `student-dash/` | Student dashboard graphics | `student-banner.svg` reserved for the student Main header |
| `staff-dash/` | Staff dashboard graphics | `staff-banner.svg` reserved for faculty/personal Main headers |
| `admin-dash/` | Admin dashboard graphics | `admin-banner.svg` reserved for the admin Main header |
| `printing-service/` | Printing service graphics | `printing-service.svg` reserved for personal provider sections |
| `faculty-images/` | Faculty building images | `faculty-building.svg` reserved for faculty station cards |
| `location-maps/` | Manual location maps | `location-map-placeholder.svg` — the *fallback* placeholder. **Location maps shown in the app come from Supabase Storage** (uploaded via Admin → Location), so your designed maps get uploaded there, with this folder as your source files |
| `placeholders/` | Generic empty/no-image graphics | `empty-state.svg` (all EmptyState panels), `image-placeholder.svg` (ImagePlaceholder component wherever no upload exists) |
| `fonts/` | Custom font files | Not used yet — app uses system font stack |

## Replaceable assets (current files)

| File | Used by | Recommended size | Format |
|---|---|---|---|
| `branding/umpsa-logo.svg` | Login page header | 480×96 (2× display) | SVG |
| `branding/umpsa-logo-mark.svg` | Compact logo (nav/avatar) | 96×96 | SVG |
| `login/login-graphic.svg` | Auth screens graphic slot | 960×640 | SVG or PNG |
| `location-maps/location-map-placeholder.svg` | Fallback when a location has no uploaded map | 800×560 | PNG or SVG |
| `printing-service/printing-service.svg` | Printing service graphic slot | 640×400 | SVG or PNG |
| `student-dash/student-banner.svg` | Student Main banner slot | 1280×320 | SVG or PNG |
| `staff-dash/staff-banner.svg` | Staff Main banner slot | 1280×320 | SVG or PNG |
| `admin-dash/admin-banner.svg` | Admin Main banner slot | 1280×320 | SVG or PNG |
| `faculty-images/faculty-building.svg` | Faculty station card imagery | 400×400 | PNG/JPEG/SVG |
| `placeholders/empty-state.svg` | Every EmptyState panel | 320×220, **no text** (captions come from the UI) | SVG |
| `placeholders/image-placeholder.svg` | ImagePlaceholder (no upload yet) | 200×150, no text | SVG |

## How to replace an asset

1. Design in Figma, export at the recommended size (2× for raster PNG/JPEG).
2. Save the file **with the same filename into the same folder**.
3. If you switch format (e.g. SVG → PNG), update the import path in
   `frontend/src/assets/assets.js` — that file is the only place that maps
   asset names to files.
4. New asset types: add the file to the right folder, then add one export in
   `assets.js`. Components never import image paths directly.

## Location images vs. this folder

Location thumbnails and pickup maps **displayed in the app are dynamic**:
administrators upload them through Admin → Location into the Supabase
`location-images` bucket, and the app serves them from there (never
hardcoded). Use `assets/location-maps/` as your workshop for designing those
maps in Figma, then upload the finished files via Admin → Location.

## Colours, typography, spacing

All shared visual values are centralized in
`frontend/src/styles/variables.css` — colours, font sizes, spacing scale,
radii, shadows, nav height. Change the theme there once; every component
reads tokens. Page-specific styling lives in each page's own
`PageName.css`, and reusable component styling in
`components/<Name>/<Name>.css` — so a redesign never requires touching
business logic or Supabase calls.
