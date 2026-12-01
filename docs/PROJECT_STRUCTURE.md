# UMPSA Printing — Project Structure

Five top-level folders, each with a single responsibility:

```
UMPSA_Printing/
├── frontend/                  # the entire React app (Vite)
│   ├── index.html             # app entry HTML
│   ├── package.json           # frontend dependencies + dev/build scripts
│   ├── vite.config.js         # Vite config, '@' alias → frontend/src
│   ├── .env.example           # VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY
│   ├── public/                # static files served as-is
│   └── src/
│       ├── main.jsx           # mounts the app (nothing else)
│       ├── App.jsx            # providers + routing + auth screen switching
│       ├── components/        # reusable UI; each in its own folder (jsx + css)
│       │   ├── BottomNavigation/   # bottom tab bar (all role layouts)
│       │   ├── Button/             # primary/default/danger buttons
│       │   ├── DocumentCard/       # one faculty document card (stacked variant)
│       │   ├── DocumentPreview/    # signed-URL preview of an uploaded document
│       │   ├── EmptyState/         # dashed "nothing here" panel
│       │   ├── ImagePreview/       # location image display, placeholder, fullscreen
│       │   ├── ImageUpload/        # PNG/JPEG/WebP upload control (10 MB limit)
│       │   ├── Loading/            # loading indicator
│       │   ├── LocationCard/       # one card in the location carousel
│       │   ├── LocationCarousel/   # horizontally scrollable location cards
│       │   ├── Modal/              # simple dialog
│       │   ├── ProviderCard/       # pickup info card (image + details)
│       │   └── StackedCards/       # renders DocumentCards as a stacked deck
│       ├── contexts/
│       │   └── AuthContext.jsx     # session + profile state (single owner)
│       ├── hooks/
│       │   ├── useAuth.js          # re-export of useAuth
│       │   └── useLocations.js     # locations + per-location provider counts
│       ├── layouts/
│       │   ├── RoleLayout.jsx      # shared shell: page + BottomNavigation
│       │   ├── StudentLayout.jsx   # Main / New Print / Profile
│       │   ├── StaffLayout.jsx     # Main / Profile (faculty or personal)
│       │   └── AdminLayout.jsx     # Main / Location / Users / Profile
│       ├── pages/
│       │   ├── auth/
│       │   │   ├── Login/           # Login.jsx + Login.css (+ loginEmail.js)
│       │   │   ├── Register/        # registration request (admin approves)
│       │   │   └── ForgotPassword/  # reset email to mapped auth address
│       │   ├── student/
│       │   │   ├── Main/            # StudentMain: locations → providers → pickup
│       │   │   ├── Upload/          # StudentUpload: faculty upload + WhatsApp
│       │   │   └── Profile/         # StudentProfile
│       │   ├── staff/
│       │   │   ├── faculty/
│       │   │   │   ├── Main/        # FacultyMain: queue, stacked cards, status
│       │   │   │   └── Profile/     # FacultyProfile: station settings
│       │   │   └── personal/
│       │   │       ├── Main/        # PersonalMain: service info (no uploads)
│       │   │       └── Profile/     # PersonalProfile: WhatsApp, printer, pickup
│       │   └── admin/
│       │       ├── Main/            # AdminMain: statistics, pending items
│       │       ├── Location/        # AdminLocation: CRUD, images, ordering
│       │       ├── Users/           # AdminUsers: roles, approvals, deactivation
│       │       └── Profile/         # AdminProfile
│       ├── routes/
│       │   ├── AppRoutes.jsx        # role → layout table
│       │   └── ProtectedRoute.jsx   # frontend role guard (RLS is the real check)
│       ├── services/                # ALL Supabase access lives here
│       │   ├── supabase.js          # client, bucket names, locationImageUrl()
│       │   ├── authService.js       # login/logout/session (username → email)
│       │   ├── userService.js       # profiles: fetch/update/create/role/active
│       │   ├── locationService.js   # locations CRUD, approved stations, images
│       │   ├── orderService.js      # faculty document submission, queue, stats
│       │   ├── staffService.js      # stations, pending submissions, approval
│       │   ├── storageService.js    # upload/download/signed URLs
│       │   └── whatsappService.js   # WhatsApp Click-to-Chat links
│       └── styles/
│           ├── variables.css        # design tokens (Figma theme entry point)
│           ├── reset.css            # minimal element reset
│           └── global.css           # shared classes (buttons, badges, forms)
├── backend/                   # README explaining the Supabase-as-backend boundary
├── assets/                    # original design resources (images/, location-images/,
│                              #   icons/, fonts/, logos/, figma/)
├── database/
│   └── supabase/              # standard Supabase CLI directory
│       ├── migrations/        # 001_locations_and_stations.sql,
│       │                      #   002_role_pages_and_registration.sql
│       ├── functions/         # Edge Functions go here when added (currently empty)
│       └── (config.toml, seed.sql are created by `supabase init` / CLI)
│   ├── schema/                # human-readable schema reference (docs only)
│   └── policies/              # human-readable RLS policy reference (docs only)
├── docs/                      # PROJECT_STRUCTURE, SETUP_GUIDE, DATABASE_SCHEMA,
│                              #   USER_ROLES, SKILLS_USED, DEPLOYMENT, FIGMA_GUIDE
├── package.json               # npm workspaces; `npm run dev/build` forwards to frontend
├── vercel.json                # deploys frontend/ as the Vercel root directory
├── .env.example               # same variables as frontend/.env.example
└── .gitignore
```

## Which file controls what

| Feature | Files |
|---|---|
| Login / register / reset | `frontend/src/pages/auth/*` |
| Student locations & pickup info | `pages/student/Main/`, `components/LocationCard`, `LocationCarousel`, `ProviderCard`, `ImagePreview` |
| Student new print (faculty + personal) | `pages/student/Upload/`, `services/orderService.js`, `whatsappService.js` |
| Faculty printing queue | `pages/staff/faculty/Main/`, `components/DocumentCard`, `StackedCards`, `DocumentPreview` |
| Personal provider service/pickup | `pages/staff/personal/*`, `services/staffService.js` |
| Admin locations & images | `pages/admin/Location/`, `services/locationService.js`, `components/ImageUpload` |
| Admin users & approvals | `pages/admin/Users/`, `services/userService.js`, `staffService.js` |
| Navigation per role | `layouts/*`, `components/BottomNavigation`, `routes/AppRoutes.jsx` |
| Colours/typography/spacing | `frontend/src/styles/variables.css` |
| Database & security policies | `database/supabase/migrations/*.sql` |

## Conventions

- One folder per page and per component, each with its own `.jsx` + `.css`
  (scoped BEM-style class names, e.g. `.student-upload__personal`).
- All Supabase queries live in `frontend/src/services/` — never inside pages.
- Dynamic location images are never hardcoded; they are uploaded through
  Admin → Location and served from the Supabase `location-images` bucket.
- `backend/` contains no executable server code: Supabase (database, auth,
  storage, RLS, future Edge Functions) is the backend.
