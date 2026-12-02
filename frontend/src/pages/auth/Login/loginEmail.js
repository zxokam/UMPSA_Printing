// Internal auth-identity mapping for accounts registered WITHOUT an email:
// username "ali" maps to the hidden auth identifier ali@umpsa-printing.local.
// This string is never shown to users and is not a real mailbox — it exists
// only because Supabase Auth requires an email-shaped identifier per account.
// Login accepts the username (resolved via resolve_login_email RPC) or email.
export function usernameToEmail(username) {
  return `${username.trim().toLowerCase()}@umpsa-printing.local`
}
