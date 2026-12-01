---
name: umpsa-printing-supabase
description: "UMPSA Printing database, storage and migration rules. Use when touching supabase/ or any service file."
---

# UMPSA Printing Supabase Rules

- All migrations in `supabase/migrations/`, numbered; never edit an applied migration.
- Tables: `profiles` (role: student|staff|admin, is_active), `locations` (thumbnail_path,
  location_image_path, collection_instructions, all nullable so locations can be created
  before Figma designs are uploaded), `printing_stations` (station_type faculty|personal,
  pickup_image_path, pickup_instructions, approved_collection_point,
  pickup_submission_status pending|approved|rejected, is_approved, whatsapp_number,
  service_info, operating_hours, printer_details), `print_documents` (faculty uploads only),
  `registration_requests` (public insert, admin review).
- Storage buckets: `location-images` (public, admin-managed, PNG/JPEG/WebP ≤10MB) and
  `student-documents` (private; per-student paths under `faculty/<uid>/...`).
  Location images stay separate from private student documents.
- RLS is the enforcement layer: locations readable by authenticated users, writable by
  admins (`is_admin()` helper); students only see approved+available stations; personal
  provider pickup changes go through `pickup_submission_status = 'pending'` for admin approval.
- No lat/lng columns, no map API keys, no external map services anywhere.
- Personal printing stores no documents and no history — WhatsApp Click-to-Chat only.
- Never put service-role keys or secrets in frontend files; only the anon key in `.env`.
