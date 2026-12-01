# Assets — original design resources

Central place for design source files. Replace files here freely; runtime
assets are imported/bundled through the Vite build (`frontend/public/` for
static files served as-is, `frontend/src/` imports for bundled assets).

| Folder | Contents |
|---|---|
| `images/` | General artwork and illustrations |
| `location-images/` | Marked pickup-location images (the versions uploaded to Supabase Storage come from here) |
| `icons/` | Icon source files |
| `fonts/` | Custom font files |
| `logos/` | UMPSA Printing logo variants |
| `figma/` | Figma exports / design specs for each page |

Notes:
- Do **not** hardcode image paths in components. Location images shown in the
  app are managed dynamically by administrators through Supabase Storage
  (`location-images` bucket, Admin → Location).
- No Google Maps, GPS or mapping APIs — location imagery is uploaded images only.
