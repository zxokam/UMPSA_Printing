import { supabase, STUDENT_DOCUMENTS_BUCKET } from './supabase.js'

const MAX_DOC_BYTES = 20 * 1024 * 1024

// Faculty printing: upload a student document and record the order.
export async function submitFacultyDocument({ studentId, stationId, file }) {
  if (file.size > MAX_DOC_BYTES) {
    return { error: { message: 'Document must be 20 MB or smaller.' } }
  }
  const path = `faculty/${studentId}/${Date.now()}-${file.name}`
  const { error: upErr } = await supabase.storage.from(STUDENT_DOCUMENTS_BUCKET).upload(path, file)
  if (upErr) return { error: upErr }
  return supabase.from('print_documents').insert({
    student_id: studentId,
    station_id: stationId,
    storage_path: path,
    file_name: file.name,
  })
}

// Documents submitted to the signed-in staff member's station (or all, for admins).
export async function fetchPrintDocuments() {
  const { data, error } = await supabase
    .from('print_documents')
    .select('*, profiles(full_name, username), printing_stations(name)')
    .order('created_at', { ascending: false })
  return { data, error }
}

export async function updateDocumentStatus(docId, status) {
  return supabase.from('print_documents').update({ status }).eq('id', docId)
}

// The signed-in student's own faculty printing history (newest first).
export async function fetchMyDocuments(studentId) {
  const { data, error } = await supabase
    .from('print_documents')
    .select('*, printing_stations(name, locations(name))')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false })
  return { data, error }
}

// Stats for the admin overview.
export async function fetchAdminStats() {
  const [loc, st, pend] = await Promise.all([
    supabase.from('locations').select('id', { count: 'exact', head: true }),
    supabase.from('printing_stations').select('id', { count: 'exact', head: true }),
    supabase
      .from('printing_stations')
      .select('id', { count: 'exact', head: true })
      .eq('pickup_submission_status', 'pending'),
  ])
  return { locations: loc.count ?? 0, stations: st.count ?? 0, pending: pend.count ?? 0 }
}
