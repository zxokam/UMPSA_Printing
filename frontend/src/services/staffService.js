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

// ============ Staff application workflow (migration 004) ============

// The signed-in student's own applications (any status).
export async function fetchMyApplications() {
  const { data, error } = await supabase
    .from('staff_applications')
    .select('*')
    .order('created_at', { ascending: false })
  return { data: data ?? [], error }
}

// Submit a staff application. RLS blocks non-students and duplicate
// pending/approved applications (server-enforced, migration 004).
export async function submitStaffApplication(fields) {
  const { data: userData } = await supabase.auth.getUser()
  return supabase.from('staff_applications').insert({
    user_id: userData?.user?.id,
    staff_type: fields.staff_type,
    whatsapp_number: fields.whatsapp_number,
    assigned_faculty: fields.assigned_faculty ?? null,
    preferred_station: fields.preferred_station ?? null,
    service_name: fields.service_name ?? null,
    preferred_location_ids: fields.preferred_location_ids ?? [],
    reason: fields.reason ?? null,
  })
}

// All applications for admins (with applicant profile join).
export async function fetchStaffApplications() {
  const { data, error } = await supabase
    .from('staff_applications')
    .select('*, profiles(username, full_name)')
    .order('created_at', { ascending: false })
  return { data: data ?? [], error }
}

// Trusted RPCs (migration 004) — server verifies admin rights.
export async function approveApplication(applicationId, stationName, locationId) {
  return supabase.rpc('approve_staff_application', {
    application_id: applicationId,
    station_name: stationName ?? null,
    location_id: locationId ?? null,
  })
}

export async function rejectApplication(applicationId, reason) {
  return supabase.rpc('reject_staff_application', {
    application_id: applicationId,
    reason: reason ?? null,
  })
}

export async function revokeStaff(userId) {
  return supabase.rpc('revoke_staff_access', { user_id: userId })
}

// Server-side account mode switch (RLS-safe; never grants permissions).
export async function setAccountMode(mode) {
  return supabase.rpc('set_account_mode', { new_mode: mode })
}
