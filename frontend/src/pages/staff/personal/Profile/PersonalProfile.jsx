import { useEffect, useState } from 'react'
import { useAuth } from '../../../../hooks/useAuth.js'
import { logout } from '../../../../services/authService.js'
import { updateProfile } from '../../../../services/userService.js'
import { fetchMyStation, updateStation } from '../../../../services/staffService.js'
import PageHeader from '../../../../components/PageHeader/PageHeader.jsx'
import ExpandableCard from '../../../../components/ExpandableCard/ExpandableCard.jsx'
import Button from '../../../../components/Button/Button.jsx'
import Input from '../../../../components/Input/Input.jsx'
import StatusIndicator from '../../../../components/StatusIndicator/StatusIndicator.jsx'
import ImageUpload from '../../../../components/ImageUpload/ImageUpload.jsx'
import ImagePreview from '../../../../components/ImagePreview/ImagePreview.jsx'
import { LogOut, KeyRound } from 'lucide-react'
import './PersonalProfile.css'

// Personal provider profile: contact details, printer details, registered
// location, pickup instructions + custom pickup image. Pickup changes go to
// 'pending' until an administrator approves them.
export default function PersonalProfile() {
  const { profile, session } = useAuth()
  const [fullName, setFullName] = useState(profile?.full_name ?? '')
  const [whatsapp, setWhatsapp] = useState(profile?.whatsapp_number ?? '')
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
    const { error } = await updateProfile(session.user.id, {
      full_name: fullName,
      whatsapp_number: whatsapp,
    })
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
      <PageHeader title="Profile" />

      <div className="personal-profile__card card">
        <div><dt className="personal-profile__label">Full name</dt><dd>{profile?.full_name ?? '—'}</dd></div>
        <div><dt className="personal-profile__label">Username</dt><dd>{profile?.username}</dd></div>
        <div>
          <dt className="personal-profile__label">Approval status</dt>
          <dd><StatusIndicator status={station?.pickup_submission_status} /></dd>
        </div>
      </div>

      <ExpandableCard header={<span className="row"><KeyRound size={16} /> Edit profile & contact</span>}>
        <form onSubmit={handleSaveProfile} className="stack">
          <Input label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <Input
            label="WhatsApp number"
            type="tel"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="e.g. 60123456789"
          />
          <Button variant="primary" type="submit">Save profile</Button>
        </form>
      </ExpandableCard>

      {station ? (
        <ExpandableCard header={<span>Printing service & pickup details</span>}>
          <form onSubmit={handleSavePickup} className="stack">
            <Input label="Printing service name" value={station.name ?? ''} onChange={(e) => set('name', e.target.value)} />
            <Input
              label="WhatsApp contact number"
              type="tel"
              value={station.whatsapp_number ?? ''}
              onChange={(e) => set('whatsapp_number', e.target.value)}
              placeholder="e.g. 60123456789"
            />
            <label className="personal-profile__field">
              Printer information
              <textarea rows={2} value={station.printer_details ?? ''} onChange={(e) => set('printer_details', e.target.value)} />
            </label>
            <label className="personal-profile__field">
              Printing prices
              <textarea rows={2} value={station.service_info ?? ''} onChange={(e) => set('service_info', e.target.value)} />
            </label>
            <Input label="Operating hours" value={station.operating_hours ?? ''} onChange={(e) => set('operating_hours', e.target.value)} />
            <Input label="Registered pickup location" value={station.locations?.name ?? 'Set by administrator'} disabled />
            <Input label="Approved collection point" value={station.approved_collection_point ?? ''} onChange={(e) => set('approved_collection_point', e.target.value)} />
            <label className="personal-profile__field">
              Pickup instructions
              <textarea rows={3} value={station.pickup_instructions ?? ''} onChange={(e) => set('pickup_instructions', e.target.value)} />
            </label>
            <div>
              <p className="personal-profile__label">Custom pickup location image</p>
              <ImagePreview path={station.pickup_image_path} alt="Pickup image" />
              <ImageUpload
                path={`${station.id}/pickup_image.png`}
                label="Upload / replace pickup image (PNG/JPEG/WebP, max 10 MB)"
                onUploaded={() => fetchMyStation(session.user.id).then(setStation)}
                onError={setError}
              />
            </div>
            <Button variant="primary" type="submit">Submit for approval</Button>
            <p className="empty-note">
              Location changes must be approved by an administrator before students see them.
            </p>
          </form>
        </ExpandableCard>
      ) : (
        <p className="empty-note">No service registered to your account yet.</p>
      )}

      <ExpandableCard header={<span className="row"><KeyRound size={16} /> Change password</span>}>
        <p className="empty-note">
          Use "Forgot password?" on the login screen or ask an administrator to send a reset
          to {profile?.username}@umpsa-printing.local.
        </p>
      </ExpandableCard>

      {message && <p className="success-note">{message}</p>}
      {error && <p className="error-note">{error}</p>}
      <Button onClick={logout} className="personal-profile__logout">
        <LogOut size={16} /> Logout
      </Button>
    </div>
  )
}
