# User Roles & Permissions

Four role experiences. The single `profiles.role` value is
`student` | `staff` | `admin`; whether staff sees the **faculty** or
**personal** experience is decided by `printing_stations.station_type`.

## Student

Navigation: **Main · New Print · Profile** (`StudentLayout`).

- Browse locations (carousel) → providers → pickup info with images.
- **Faculty printing**: upload original documents (PNG/JPEG/WebP + document
  files, 10 MB limit) to a faculty station; sees stacked document cards,
  swipeable previews and file downloads; status `submitted → printing →
  ready → collected`; printing history saved on the server.
- **Personal printing**: pick a provider, set basic printing preferences,
  get a prepared WhatsApp message; attaches the document **manually** in
  WhatsApp. No website upload, no request dashboard, no saved history for
  this flow.
- Profile: account info, WhatsApp number, provider (station) application.

## Faculty Staff (`station_type = 'faculty'`)

Navigation: **Main · Profile** (`StaffLayout`).

- Printing queue of submitted faculty documents: stacked cards, previews,
  downloads.
- Accept orders and update printing status.
- Access limited to **their own** station's documents (RLS enforces this).
- Saved printing history via `print_documents`.
- Profile: account details + authorized station settings.
- **No WhatsApp communication** in this flow.

## Personal Staff (`station_type = 'personal'`)

Navigation: **Main · Profile** (`StaffLayout`).

- Service info, printing availability toggle, pickup details and custom
  pickup images.
- Contact happens outside the app (students open a WhatsApp Click-to-Chat
  link built by `whatsappService.js` and attach files themselves).
- **No** printing request dashboard, **no** saved printing history, **no**
  access to faculty orders. Submission of pickup info requires admin approval
  (`pickup_submission_status`).

## Administrator

Navigation: **Main · Location · Users · Profile** (`AdminLayout`).

- **Main**: statistics, pending submissions (registrations + station pickup
  submissions).
- **Location**: create/edit/archive locations, upload/remove custom thumbnail
  and pickup images (`location-images` bucket), toggle faculty/personal
  printing availability, reorder (`sort_order`), manage printing stations.
- **Users**: approve registration and staff applications, assign roles,
  deactivate accounts (`is_active`), manage staff roles.
- **Profile**: account and settings.

## Enforcement

- Database: Row Level Security policies (see `DATABASE_SCHEMA.md`) — the real
  authorization layer.
- Frontend: `routes/ProtectedRoute.jsx` + role layouts choose what is shown;
  bypassing them grants nothing the RLS rules don't allow.
