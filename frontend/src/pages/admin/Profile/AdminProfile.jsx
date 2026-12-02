import { useState } from 'react';
import { useAuth } from '../../../hooks/useAuth.js'
import { logout } from '../../../services/authService.js'
import { updateProfile } from '../../../services/userService.js'
import PageHeader from '../../../components/PageHeader/PageHeader.jsx'
import ExpandableCard from '../../../components/ExpandableCard/ExpandableCard.jsx'
import Button from '../../../components/Button/Button.jsx'
import Input from '../../../components/Input/Input.jsx'
import { LogOut, KeyRound, ShieldCheck, Settings } from 'lucide-react'
import './AdminProfile.css'

// Administrator profile: account info, security and system settings notes.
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
      <PageHeader title="Profile" />

      <div className="admin-profile__card card">
        <div><dt className="admin-profile__label">Administrator</dt><dd>{profile?.full_name ?? profile?.username}</dd></div>
        <div><dt className="admin-profile__label">Username</dt><dd>{profile?.username}</dd></div>
        <div><dt className="admin-profile__label">Role</dt><dd>{profile?.role}</dd></div>
      </div>

      <ExpandableCard header={<span className="row"><Settings size={16} /> Account settings</span>}>
        <form onSubmit={handleSave} className="stack">
          <Input label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <Button variant="primary" type="submit">Save</Button>
        </form>
        {message && <p className="success-note">{message}</p>}
        {error && <p className="error-note">{error}</p>}
      </ExpandableCard>

      <ExpandableCard header={<span className="row"><KeyRound size={16} /> Change password</span>}>
        <p className="empty-note">
          Passwords are managed in Supabase Auth. Send a reset email from Supabase Studio to{' '}
          <code>{profile?.username}@umpsa-printing.local</code>.
        </p>
      </ExpandableCard>

      <ExpandableCard header={<span className="row"><ShieldCheck size={16} /> Security & system settings</span>}>
        <p className="empty-note">
          Row Level Security policies, storage buckets and location images are configured in
          Supabase. Database changes go through migrations in <code>database/supabase/migrations/</code>.
        </p>
      </ExpandableCard>

      <Button onClick={logout} className="admin-profile__logout">
        <LogOut size={16} /> Logout
      </Button>
    </div>
  )
}
