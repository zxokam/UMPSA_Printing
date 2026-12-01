import { useState } from 'react'
import { useAuth } from '../../../hooks/useAuth.js'
import { logout } from '../../../services/authService.js'
import { updateProfile } from '../../../services/userService.js'
import PageHeader from '../../../components/PageHeader/PageHeader.jsx'
import ExpandableCard from '../../../components/ExpandableCard/ExpandableCard.jsx'
import Button from '../../../components/Button/Button.jsx'
import Input from '../../../components/Input/Input.jsx'
import { CircleUserRound, LogOut, KeyRound, Store } from 'lucide-react'
import './StudentProfile.css'

// Student profile: info card, editable forms, provider application note, logout.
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
      <PageHeader title="Profile" />

      <div className="student-profile__header">
        <div className="student-profile__avatar" aria-hidden="true">
          {(profile?.full_name ?? profile?.username ?? '?').slice(0, 1).toUpperCase()}
        </div>
        <div>
          <p className="student-profile__name">{profile?.full_name ?? profile?.username}</p>
          <p className="empty-note">@{profile?.username} · Student</p>
        </div>
      </div>

      <ExpandableCard header={<span className="row"><KeyRound size={16} /> Edit profile</span>}>
        <form onSubmit={handleSave} className="stack">
          <Input label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <Input
            label="WhatsApp number"
            type="tel"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="e.g. 60123456789"
          />
          <Button variant="primary" type="submit">Save</Button>
        </form>
        {message && <p className="success-note">{message}</p>}
        {error && <p className="error-note">{error}</p>}
      </ExpandableCard>

      <ExpandableCard header={<span className="row"><KeyRound size={16} /> Change password</span>}>
        <p className="empty-note">
          Passwords are managed by Supabase Auth. Use "Forgot password?" on the login screen,
          or ask an administrator to send you a reset link
          ({profile?.username}@umpsa-printing.local).
        </p>
      </ExpandableCard>

      <ExpandableCard header={<span className="row"><Store size={16} /> Become a Printing Provider</span>}>
        <p className="empty-note">
          To offer personal printing services, contact an administrator. Your pickup location
          and instructions will need administrator approval before students can see them.
        </p>
      </ExpandableCard>

      <Button onClick={logout} className="student-profile__logout">
        <LogOut size={16} /> Logout
      </Button>
    </div>
  )
}
