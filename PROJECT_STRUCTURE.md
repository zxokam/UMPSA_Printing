# UMPSA Printing — Project Structure

One folder per page, one folder per component, all backend calls in `src/services`.

```
src/
├── main.jsx                  # mounts the app (nothing else)
├── App.jsx                   # providers + routing + auth screen switching
├── assets/                   # images/, icons/, fonts/ (static design assets)
├── components/               # reusable UI; each in its own folder (jsx + css)
│   ├── BottomNavigation/     # bottom tab bar (used by all role layouts)
│   ├── Button/               # primary/default/danger buttons
│   ├── DocumentCard/         # one faculty document card (with stacked variant)
│   ├── DocumentPreview/      # signed-URL preview of an uploaded document
│   ├── EmptyState/           # dashed "nothing here" panel
│   ├── ImagePreview/         # location image display, placeholder, fullscreen viewer
│   ├── ImageUpload/          # PNG/JPEG/WebP upload control (10 MB limit)
│   ├── Loading/              # loading indicator
│   ├── LocationCard/         # one card in the location carousel
│   ├── LocationCarousel/     # horizontally scrollable location cards
│   ├── Modal/                # simple dialog
│   ├── ProviderCard/         # pickup info card (image + details + instructions)
│   └── StackedCards/         # renders DocumentCards as a stacked deck
├── contexts/
│   └── AuthContext.jsx       # session + profile state (single owner)
├── hooks/
│   ├── useAuth.js            # re-export of useAuth
│   └── useLocations.js       # locations + per-location provider counts
├── layouts/
│   ├── RoleLayout.jsx        # shared shell: page + BottomNavigation
│   ├── StudentLayout.jsx     # Main / New Print / Profile
│   ├── StaffLayout.jsx       # Main / Profile (faculty or personal by station_type)
│   └── AdminLayout.jsx       # Main / Location / Users / Profile
├── pages/
│   ├── auth/
│   │   ├── Login/            # Login.jsx + Login.css (+ loginEmail.js username mapping)
│   │   ├── Register/         # registration request form (admin approves)
│   │   └── ForgotPassword/   # reset email to mapped auth address
│   ├── student/
│   │   ├── Main/             # StudentMain: location carousel → providers → pickup info
│   │   ├── Upload/           # StudentUpload: faculty upload + personal WhatsApp contact
│   │   └── Profile/          # StudentProfile: info, WhatsApp number, provider application
│   ├── staff/
│   │   ├── faculty/
│   │   │   ├── Main/         # FacultyMain: printing queue, stacked cards, status updates
│   │   │   └── Profile/      # FacultyProfile: account + authorized station settings
│   │   └── personal/
│   │       ├── Main/         # PersonalMain: service info (no requests/uploads/history)
│   │       └── Profile/      # PersonalProfile: WhatsApp, printer, pickup (admin-approved)
│   └── admin/
│       ├── Main/             # AdminMain: statistics, pending submissions
│       ├── Location/         # AdminLocation: CRUD, images, toggles, ordering, archive
│       ├── Users/            # AdminUsers: roles, approvals, deactivation
│       └── Profile/          # AdminProfile: account, password guidance, settings
├── routes/
│   ├── AppRoutes.jsx         # role → layout table
│   └── ProtectedRoute.jsx    # frontend role guard (RLS is the real enforcement)
├── services/                 # ALL Supabase access lives here
│   ├── supabase.js           # client, bucket names, locationImageUrl()
│   ├── authService.js        # login/logout/session (username → auth email)
│   ├── userService.js        # profiles: fetch/update/create/role/active
│   ├── locationService.js    # locations CRUD, approved stations, image upload/remove
│   ├── orderService.js       # faculty document submission, queue, admin stats
│   ├── staffService.js       # stations, pending submissions, approval
│   ├── storageService.js     # upload/download/signed URLs
│   └── whatsappService.js    # Click-to-Chat link generation
└── styles/
    ├── variables.css         # design tokens (change here for Figma themes)
    ├── reset.css             # minimal element reset
    └── global.css            # shared classes (buttons base, badges, notes, forms)

supabase/
└── migrations/
    ├── 001_locations_and_stations.sql   # tables, RLS, location-images bucket
    └── 002_role_pages_and_registration.sql  # staff fields, registration_requests
```

## Which file controls what

| Feature | Files |
|---|---|
| Login / register / reset | `pages/auth/*` |
| Student locations & pickup info | `pages/student/Main/`, `components/LocationCard`, `LocationCarousel`, `ProviderCard`, `ImagePreview` |
| Student new print (faculty + personal) | `pages/student/Upload/`, `services/orderService.js`, `whatsappService.js` |
| Faculty printing queue | `pages/staff/faculty/Main/`, `components/DocumentCard`, `StackedCards`, `DocumentPreview` |
| Personal provider service/pickup | `pages/staff/personal/*`, `services/staffService.js` |
| Admin locations & images | `pages/admin/Location/`, `services/locationService.js`, `components/ImageUpload` |
| Admin users & approvals | `pages/admin/Users/`, `services/userService.js`, `staffService.js` |
| Navigation per role | `layouts/*`, `components/BottomNavigation`, `routes/AppRoutes.jsx` |
| Colours/typography/spacing | `styles/variables.css` |
| Database & security policies | `supabase/migrations/*.sql` |

Dynamic location images are never hardcoded — they are uploaded through Admin → Location
and served from the Supabase `location-images` bucket.
