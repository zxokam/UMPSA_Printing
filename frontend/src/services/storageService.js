import { supabase, LOCATION_IMAGES_BUCKET, STUDENT_DOCUMENTS_BUCKET } from './supabase.js'

// Central upload/download helpers for Supabase Storage.
// Private student documents live in student-documents; location images in
// location-images (public, admin-managed).

export async function uploadDocument(file, path) {
  return supabase.storage.from(STUDENT_DOCUMENTS_BUCKET).upload(path, file)
}

export async function downloadDocument(path) {
  return supabase.storage.from(STUDENT_DOCUMENTS_BUCKET).download(path)
}

export async function signedDocumentUrl(path) {
  const { data } = await supabase.storage
    .from(STUDENT_DOCUMENTS_BUCKET)
    .createSignedUrl(path, 60 * 10)
  return data?.signedUrl ?? null
}

export async function uploadLocationImageFile(file, path) {
  return supabase.storage
    .from(LOCATION_IMAGES_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: true })
}

export async function removeStorageObject(path) {
  return supabase.storage.from(LOCATION_IMAGES_BUCKET).remove([path])
}
