import { supabase } from './supabase.js'

// Printing stations the signed-in user may see (approved + available).
export async function fetchApprovedStationsFlat() {
  const { data, error } = await supabase
    .from('printing_stations')
    .select('*, locations(name)')
    .eq('is_approved', true)
    .eq('is_available', true)
  return { data, error }
}

// Personal provider pickup submissions awaiting admin review.
export async function fetchPendingSubmissions() {
  const { data } = await supabase
    .from('printing_stations')
    .select('*, profiles(full_name, username), locations(name)')
    .eq('pickup_submission_status', 'pending')
  return data ?? []
}

// Admin decision on a personal provider's pickup info.
export async function reviewSubmission(id, decision) {
  return supabase
    .from('printing_stations')
    .update({ pickup_submission_status: decision, is_approved: decision === 'approved' })
    .eq('id', id)
}

// Create or update the signed-in staff member's printing station.
export async function saveStation(fields) {
  const { id, ...values } = fields
  return id
    ? supabase.from('printing_stations').update(values).eq('id', id)
    : supabase.from('printing_stations').insert(values)
}

// Faculty station settings owned by the signed-in staff member.
export async function fetchMyStation(userId) {
  const { data } = await supabase
    .from('printing_stations')
    .select('*')
    .eq('owner_id', userId)
    .maybeSingle()
  return data
}

export async function updateStation(id, fields) {
  return supabase.from('printing_stations').update(fields).eq('id', id)
}
