import { useEffect, useState } from 'react'
import { useAuth } from '../../../../hooks/useAuth.js'
import { logout } from '../../../../services/authService.js'
import { updateProfile } from '../../../../services/userService.js'
import { fetchMyStation, updateStation } from '../../../../services/staffService.js'
import Button from '../../../../components/Button/Button.jsx'
import './PersonalProfile.css'

// Personal provider profile: contact details, printer details, registered
// location, pickup instructions. Pickup changes need administrator approval
// before students can see them (pickup_submission_status = 'pending').
export default function PersonalProfile() {
  const { profile, session } = useAuth()
  const [fullName, setFullName] = useState(profile?.full_name ?? '')
  const [station, setStation] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchMyStation(session.user.id).then(setStation)
  }, [session])

  function set(field, value) {
    setStation((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSaveProfile(e) {
    e.preventDefault()
    setMessage('')
    const { error } = await updateProfile(session.user.id, { full_name: fullName })
    if (error) setError(error.message)
    else setMessage('Profile saved.')
  }

  async function handleSavePickup(e) {
    e.preventDefault()
    setMessage('')
    setError('')
    // Proposed changes go to 'pending' until an administrator approves them.
    const { error } = await updateStation(station.id, {
      whatsapp_number: station.whatsapp_number,
      printer_details: station.printer_details,
      approved_collection_point: station.approved_collection_point,
      pickup_instructions: station.pickup_instructions,
      pickup_submission_status: 'pending',
    })
    if (error) setError(error.message)
    else setMessage('Pickup details submitted for administrator approval.')
  }

  return (
    <div className="page">
      <h1>Profile</h1>
      <dl className="pickup-details">
        <div><dt>Username</dt><dd>{profile?.username}</dd></div>
        <div><dt>Approval status</dt><dd>{station?.pickup_submission_status ?? '—'}</dd></div>
      </dl>
      <form onSubmit={handleSaveProfile} className="stack">
        <label>Full name <input value={fullName} onChange={(e) => setFullName(e.target.value)} /></label>
        <Button variant="primary" type="submit">Save profile</Button>
      </form>

      <h2>Service & pickup details</h2>
      {station ? (
        <form onSubmit={handleSavePickup} className="stack">
          <label>WhatsApp number <input value={station.whatsapp_number ?? ''} onChange={(e) => set('whatsapp_number', e.target.value)} placeholder="e.g. 60123456789" /></label>
          <label>Printer details <textarea value={station.printer_details ?? ''} onChange={(e) => set('printer_details', e.target.value)} /></label>
          <label>Registered location <input value={station.location_name ?? ''} disabled /></label>
          <label>Approved collection point <input value={station.approved_collection_point ?? ''} onChange={(e) => set('approved_collection_point', e.target.value)} /></label>
          <label>Pickup instructions <textarea value={station.pickup_instructions ?? ''} onChange={(e) => set('pickup_instructions', e.target.value)} /></label>
          <Button variant="primary" type="submit">Submit for approval</Button>
        </form>
      ) : (
        <p className="empty-note">No service registered to your account yet.</p>
      )}
      <p className="empty-note">
        Private hostel room information must not be published — use approved collection points only.
      </p>
      {message && <p className="success-note">{message}</p>}
      {error && <p className="error-note">{error}</p>}
      <Button onClick={logout}>Sign out</Button>
    </div>
  )
}
