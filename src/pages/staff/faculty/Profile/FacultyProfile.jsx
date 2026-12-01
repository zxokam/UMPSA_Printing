import { useEffect, useState } from 'react'
import { useAuth } from '../../../../hooks/useAuth.js'
import { logout } from '../../../../services/authService.js'
import { updateProfile } from '../../../../services/userService.js'
import { fetchMyStation, saveStation, updateStation } from '../../../../services/staffService.js'
import Button from '../../../../components/Button/Button.jsx'
import './FacultyProfile.css'

// Faculty staff profile: account info + authorized printing station settings.
export default function FacultyProfile() {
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

  async function handleSaveStation(e) {
    e.preventDefault()
    setMessage('')
    const { id, ...values } = station
    const { error } = id
      ? await updateStation(id, values)
      : await saveStation({ ...values, owner_id: session.user.id, station_type: 'faculty' })
    if (error) setError(error.message)
    else setMessage('Station settings saved.')
  }

  return (
    <div className="page">
      <h1>Profile</h1>
      <dl className="pickup-details">
        <div><dt>Username</dt><dd>{profile?.username}</dd></div>
        <div><dt>Role</dt><dd>{profile?.role}</dd></div>
      </dl>
      <form onSubmit={handleSaveProfile} className="stack">
        <label>Full name <input value={fullName} onChange={(e) => setFullName(e.target.value)} /></label>
        <Button variant="primary" type="submit">Save profile</Button>
      </form>

      <h2>Printing station</h2>
      {station ? (
        <form onSubmit={handleSaveStation} className="stack">
          <label>Station name <input value={station.name ?? ''} onChange={(e) => set('name', e.target.value)} /></label>
          <label>Building / Hostel <input value={station.building_name ?? ''} onChange={(e) => set('building_name', e.target.value)} /></label>
          <label>Floor <input value={station.floor ?? ''} onChange={(e) => set('floor', e.target.value)} /></label>
          <label>Approved collection point <input value={station.approved_collection_point ?? ''} onChange={(e) => set('approved_collection_point', e.target.value)} /></label>
          <label>Pickup instructions <textarea value={station.pickup_instructions ?? ''} onChange={(e) => set('pickup_instructions', e.target.value)} /></label>
          <label>
            <input
              type="checkbox"
              checked={station.is_available ?? true}
              onChange={(e) => set('is_available', e.target.checked)}
            />
            Available to students
          </label>
          <Button variant="primary" type="submit">Save station</Button>
        </form>
      ) : (
        <p className="empty-note">
          No station assigned yet. An administrator creates your station and links it to you.
        </p>
      )}
      {message && <p className="success-note">{message}</p>}
      {error && <p className="error-note">{error}</p>}
      <Button onClick={logout}>Sign out</Button>
    </div>
  )
}
