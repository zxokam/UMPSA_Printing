import { supabase } from './supabase.js'
import { usernameToEmail } from '../pages/auth/Login/loginEmail.js'

// Username-and-password sign in: the username maps to the account email
// stored by the administrator (username@umpsa-printing.local).

export async function login({ username, password }) {
  return supabase.auth.signInWithPassword({
    email: usernameToEmail(username),
    password,
  })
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
