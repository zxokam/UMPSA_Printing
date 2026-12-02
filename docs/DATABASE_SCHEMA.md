# Database Schema

Authoritative source: `database/supabase/migrations/` (edit only there;
`database/schema/` and `database/policies/` are documentation extracts only).

## Tables

### `profiles` — one row per user (extends `auth.users`)

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | references `auth.users(id)` on delete cascade |
| `username` | text unique | login name; resolved to the auth email securely via `resolve_login_email` (never a synthetic domain) |
| `password_updated_at` | timestamptz | |
| `role` | text | `student` \| `staff` \| `admin`, default `student` |
| `full_name` | text | |
| `created_at` | timestamptz | |

### `locations` — campus pickup locations

`name`, `description`, `building_name`, `hostel_block`, `tower`, `floor`,
`thumbnail_path`, `location_image_path` (images in the `location-images`
bucket, nullable — create first, upload later), `collection_instructions`,
`faculty_printing_enabled`, `personal_printing_enabled` (booleans, default
true), `sort_order`, `is_active`, `is_archived`, timestamps.

No coordinates/map fields by design — location imagery is uploaded images only.

### `printing_stations` — faculty stations and personal providers

`location_id` → locations, `owner_id` → profiles,
`station_type` = `faculty` | `personal` (this is what separates faculty staff
from personal staff), building/hostel/tower/floor fields, `pickup_image_path`,
`pickup_instructions`, `approved_collection_point`, `whatsapp_number`
(personal providers — Click-to-Chat contact),
`pickup_submission_status` = `pending` | `approved` | `rejected`,
`is_approved`, `is_available`, timestamps.

### `print_documents` — faculty printing uploads (faculty flow only)

`student_id` → profiles, `station_id` → printing_stations, `storage_path`
(private `student-documents` bucket), `file_name`,
`status` = `submitted` | `printing` | `ready` | `collected`, `created_at`.

### `registration_requests` — signup approvals (migration 002)

Submitted by anyone, reviewed/approved/rejected by admins. Approved requests
create the profile and enable the auth account.

## Relationships

```
auth.users 1─1 profiles 1─* printing_stations (owner_id)
locations 1─* printing_stations (location_id)
profiles 1─* print_documents (student_id)
printing_stations 1─* print_documents (station_id)
```

## Helper functions

- `public.is_admin()` — true when the caller's profile role is `admin`.
- `public.is_staff()` — true when the role is `staff`.

## Row Level Security

RLS is enabled on all tables; it is the **real** authorization layer (the
frontend `ProtectedRoute` is only UX).

| Table / resource | Policies |
|---|---|
| `profiles` | read/update own row; admins read active profiles (migration 002) |
| `locations` | everyone reads active locations; admins write |
| `printing_stations` | approved stations readable; admins manage; owners update their own station |
| `print_documents` | students read/insert own documents; the document's station owner and admins can read/update (queue + status updates) |
| `registration_requests` | anyone inserts; admins select/update/manage |
| `storage.location-images` | public read; admins manage |
| `storage.student-documents` | owner read/write only (private bucket) |

## Storage buckets

- `location-images` (public) — admin-managed location thumbnails and pickup
  images; the app builds public URLs via `locationImageUrl()` in
  `frontend/src/services/supabase.js`.
- `student-documents` (private) — faculty printing uploads, accessed via
  signed URLs through `storageService.js`.

## Preserved data

Existing production records (accounts, staff applications, roles, locations,
stations, faculty orders, documents, notifications) are untouched by this
restructuring — it moves no database files or data. Do not reset the database;
apply future changes as new numbered migrations.
