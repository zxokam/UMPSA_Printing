import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export const LOCATION_IMAGES_BUCKET = 'location-images'
export const STUDENT_DOCUMENTS_BUCKET = 'student-documents'

// Public URL for an object in the location-images bucket (null for no path).
export function locationImageUrl(path) {
  if (!path) return null
  return supabase.storage.from(LOCATION_IMAGES_BUCKET).getPublicUrl(path).data.publicUrl
}
