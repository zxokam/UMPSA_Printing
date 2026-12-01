import { supabase, locationImageUrl } from './supabase.js'

// Active, non-archived locations in admin-managed order.
export async function fetchLocations() {
  const { data, error } = await supabase
    .from('locations')
    .select('*')
    .eq('is_active', true)
    .eq('is_archived', false)
    .order('sort_order', { ascending: true })
  if (error) throw error
  return data
}

// All locations including inactive/archived (admin view).
export async function fetchAllLocations() {
  const { data, error } = await supabase
    .from('locations')
    .select('*')
    .order('sort_order', { ascending: true })
  if (error) throw error
  return data
}

// Approved + available stations for one location (or all), joined with their
// location for fallback image and names. Only approved rows reach students.
export async function fetchApprovedStations(locationId) {
  let query = supabase
    .from('printing_stations')
    .select('*, locations!inner(name, location_image_path, thumbnail_path, collection_instructions)')
    .eq('is_approved', true)
    .eq('pickup_submission_status', 'approved')
    .eq('is_available', true)
  if (locationId) query = query.eq('location_id', locationId)
  const { data, error } = await query
  if (error) throw error
  return data.map((row) => ({
    ...row,
    location_name: row.locations?.name,
    location_image_path: row.locations?.location_image_path,
  }))
}

// Approved station count per location id, for the card availability badge.
export async function countStationsByLocation() {
  const { data, error } = await supabase
    .from('printing_stations')
    .select('location_id')
    .eq('is_approved', true)
    .eq('pickup_submission_status', 'approved')
    .eq('is_available', true)
  if (error) throw error
  const counts = {}
  for (const row of data) {
    counts[row.location_id] = (counts[row.location_id] ?? 0) + 1
  }
  return counts
}

// Pickup image URL for a station: provider-specific image, else the
// location's default, else null (page shows a placeholder).
export function pickupImageUrl(station) {
  return locationImageUrl(station.pickup_image_path) || locationImageUrl(station.location_image_path)
}

export async function saveLocation(fields) {
  const { id, ...values } = fields
  return id
    ? supabase.from('locations').update(values).eq('id', id)
    : supabase.from('locations').insert(values)
}

export async function deleteLocation(id) {
  return supabase.from('locations').delete().eq('id', id)
}

export async function updateLocation(id, fields) {
  return supabase.from('locations').update(fields).eq('id', id)
}

// Upload (or replace) a location image and point the given column at it.
export async function uploadLocationImage(locationId, field, file) {
  const path = `${locationId}/${field}.png`
  const { error } = await supabase.storage
    .from('location-images')
    .upload(path, file, { contentType: file.type, upsert: true })
  if (error) return { error }
  return supabase.from('locations').update({ [field]: path }).eq('id', locationId)
}

export async function removeLocationImage(locationId, field, currentPath) {
  if (currentPath) {
    await supabase.storage.from('location-images').remove([currentPath])
  }
  return supabase.from('locations').update({ [field]: null }).eq('id', locationId)
}
