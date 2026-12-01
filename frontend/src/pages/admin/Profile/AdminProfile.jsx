import { useAuth } from '../../../hooks/useAuth.js'
import { logout } from '../../../services/authService.js'
import { updateProfile } from '../../../services/userService.js'
import Button from '../../../components/Button/Button.jsx'
import './AdminProfile.css'

// Administrator profile: account info, password management, system settings.
export default function AdminProfile() {
  const { profile, session } = useAuth()
  const [fullName, setFullName] = useState(profile?.full_name ?? '')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function handleSave(e) {
    e.preventDefault()
    setMessage('')
    const { error } = await updateProfile(session.user.id, { full_name: fullName })
    if (error) setError(error.message)
    else setMessage('Profile saved.')
  }

  return (
    <div className="page">
      <h1>Profile</h1>
      <dl className="pickup-details">
        <div><dt>Username</dt><dd>{profile?.username}</dd></div>
        <div><dt>Role</dt><dd>{profile?.role}</dd></div>
      </dl>
      <form onSubmit={handleSave} className="stack">
        <label>Full name <input value={fullName} onChange={(e) => setFullName(e.target.value)} /></label>
        <Button variant="primary" type="submit">Save</Button>
      </form>

      <h2>Security</h2>
      <p className="empty-note">
        Passwords are managed in Supabase Auth. Send a reset email from Supabase Studio
        (email: <code>{profile?.username}@umpsa-printing.local</code>).
      </p>

      <h2>System settings</h2>
      <p className="empty-note">
        Location images, storage buckets and database policies are configured in Supabase.
        See the supabase/ folder for migrations.
      </p>
      {message && <p className="success-note">{message}</p>}
      {error && <p className="error-note">{error}</p>}
      <Button onClick={logout}>Sign out</Button>
    </div>
  )
}
