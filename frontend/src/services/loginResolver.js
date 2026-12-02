import { supabase } from './supabase.js'

// Secure username → auth-email resolution via the resolve_login_email RPC
// (migration 005). Returns null when the identifier cannot be resolved.
export async function resolveLoginEmail(identifier) {
  const value = (identifier ?? '').trim()
  if (!value) return null
  const { data, error } = await supabase.rpc('resolve_login_email', {
    identifier: value,
  })
  if (error) return null
  return data ?? null
}
