import { supabase } from './supabase.js'

export async function fetchProfile(userId) {
  const { data } = await supabase.from('profiles').select('*').eq('id', userId).single()
  return data
}

export async function updateProfile(userId, fields) {
  return supabase.from('profiles').update(fields).eq('id', userId)
}

export async function fetchAllProfiles() {
  const { data, error } = await supabase.from('profiles').select('*')
  return { data, error }
}

export async function createUserProfile({ username, role, full_name }) {
  return supabase.from('profiles').insert({
    username: username.toLowerCase(),
    role,
    full_name,
  })
}

export async function setUserRole(userId, role) {
  return supabase.from('profiles').update({ role }).eq('id', userId)
}
