import { useEffect, useState } from 'react'
import { useAuth } from '../../../../hooks/useAuth.js'
import { logout } from '../../../../services/authService.js'
import { updateProfile } from '../../../../services/userService.js'
import { fetchMyStation, updateStation, saveStation } from '../../../../services/staffService.js'
import PageHeader from '../../../../components/PageHeader/PageHeader.jsx'
import ExpandableCard from '../../../../components/ExpandableCard/ExpandableCard.jsx'
import AvailabilitySwitch from '../../../../components/AvailabilitySwitch/AvailabilitySwitch.jsx'
import Button from '../../../../components/Button/Button.jsx'
import Input from '../../../../components/Input/Input.jsx'
import { LogOut, KeyRound } from 'lucide-react'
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
      <PageHeader title="Profile" />

      <div className="faculty-profile__card card">
        <div><dt className="faculty-profile__label">Full name</dt><dd>{profile?.full_name ?? '—'}</dd></div>
        <div><dt className="faculty-profile__label">Username</dt><dd>{profile?.username}</dd></div>
        <div>
          <dt className="faculty-profile__label">Assigned station</dt>
          <dd>{station?.name ?? 'No station assigned yet — an administrator creates it.'}</dd>
        </div>
        <div>
          <dt className="faculty-profile__label">Station availability</dt>
          <dd>
            <AvailabilitySwitch
              checked={station?.is_available ?? false}
              disabled={!station}
              label={station?.is_available ? 'Online' : 'Offline'}
              onChange={(v) => {
                set('is_available', v)
                updateStation(station.id, { is_available: v }).then(({ error }) => {
                  if (error) setError(error.message)
                })
              }}
            />
          </dd>
        </div>
      </div>

      <ExpandableCard header={<span className="row"><KeyRound size={16} /> Edit profile</span>}>
        <form onSubmit={handleSaveProfile} className="stack">
          <Input label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <Button variant="primary" type="submit">Save profile</Button>
        </form>
      </ExpandableCard>

      {station && (
        <ExpandableCard header={<span>Printing service settings</span>}>
          <form onSubmit={handleSaveStation} className="stack">
            <Input label="Station name" value={station.name ?? ''} onChange={(e) => set('name', e.target.value)} />
            <Input label="Building / Hostel" value={station.building_name ?? ''} onChange={(e) => set('building_name', e.target.value)} />
            <Input label="Floor" value={station.floor ?? ''} onChange={(e) => set('floor', e.target.value)} />
            <Input label="Approved collection point" value={station.approved_collection_point ?? ''} onChange={(e) => set('approved_collection_point', e.target.value)} />
            <label className="faculty-profile__textarea-label">
              Pickup instructions
              <textarea rows={3} value={station.pickup_instructions ?? ''} onChange={(e) => set('pickup_instructions', e.target.value)} />
            </label>
            <Button variant="primary" type="submit">Save station</Button>
          </form>
        </ExpandableCard>
      )}

      <ExpandableCard header={<span className="row"><KeyRound size={16} /> Change password</span>}>
        <p className="empty-note">
          Use "Forgot password?" on the login screen or ask an administrator to send a reset
          to {profile?.username}@umpsa-printing.local.
        </p>
      </ExpandableCard>

      {message && <p className="success-note">{message}</p>}
      {error && <p className="error-note">{error}</p>}
      <Button onClick={logout} className="faculty-profile__logout">
        <LogOut size={16} /> Logout
      </Button>
    </div>
  )
}
