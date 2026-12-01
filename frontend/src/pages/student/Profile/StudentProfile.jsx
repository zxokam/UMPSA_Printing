import { useState } from 'react'
import { useAuth } from '../../../hooks/useAuth.js'
import { logout } from '../../../services/authService.js'
import { updateProfile } from '../../../services/userService.js'
import Button from '../../../components/Button/Button.jsx'
import './StudentProfile.css'

// Student profile: personal info, WhatsApp number, provider application note.
export default function StudentProfile() {
  const { profile, session } = useAuth()
  const [fullName, setFullName] = useState(profile?.full_name ?? '')
  const [whatsapp, setWhatsapp] = useState(profile?.whatsapp_number ?? '')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function handleSave(e) {
    e.preventDefault()
    setMessage('')
    setError('')
    const { error } = await updateProfile(session.user.id, {
      full_name: fullName,
      whatsapp_number: whatsapp,
    })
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
        <label>WhatsApp number <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="e.g. 60123456789" /></label>
        <Button variant="primary" type="submit">Save</Button>
      </form>
      <h2>Become a printing provider</h2>
      <p className="empty-note">
        To offer personal printing services, contact an administrator. Your pickup location and
        instructions will need administrator approval before students can see them.
      </p>
      {message && <p className="success-note">{message}</p>}
      {error && <p className="error-note">{error}</p>}
      <Button onClick={logout}>Sign out</Button>
    </div>
  )
}
