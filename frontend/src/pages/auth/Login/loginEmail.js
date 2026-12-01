// Username-to-auth-email mapping shared by login and password recovery:
// username "ali" maps to the auth email ali@umpsa-printing.local.
export function usernameToEmail(username) {
  return `${username.trim().toLowerCase()}@umpsa-printing.local`
}
