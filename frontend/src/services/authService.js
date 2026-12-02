import { supabase } from './supabase.js'
import { resolveLoginEmail } from './loginResolver.js'

// Username-and-password sign in. The identifier may be a username OR the
// real registered email. Usernames are resolved to their auth email through
// the secure resolve_login_email RPC (migration 005) — the client never
// constructs or guesses email addresses, and registered emails are not
// exposed publicly (the RPC returns a single mapped email only).

export async function login({ identifier, password }) {
  const email = await resolveLoginEmail(identifier)
  if (!email) {
    return { error: { message: 'Invalid username or password.' } }
  }
  return supabase.auth.signInWithPassword({ email, password })
}

export async function logout() {
  return supabase.auth.signOut()
}

export async function getSession() {
  const { data } = await supabase.auth.getSession()
  return data.session
}

export function onAuthChange(callback) {
  return supabase.auth.onAuthStateChange((_event, session) => callback(session))
}
