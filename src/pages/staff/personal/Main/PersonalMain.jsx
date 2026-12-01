import { useEffect, useState } from 'react'
import { useAuth } from '../../../../hooks/useAuth.js'
import { fetchMyStation, updateStation } from '../../../../services/staffService.js'
import Button from '../../../../components/Button/Button.jsx'
import EmptyState from '../../../../components/EmptyState/EmptyState.jsx'
import './PersonalMain.css'

// Personal provider Main: service information only — availability, prices,
// operating hours, visibility. No requests, uploads or history (personal
// printing students contact via WhatsApp; admin approves pickup details).
export default function PersonalMain() {
  const { session } = useAuth()
  const [station, setStation] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchMyStation(session.user.id).then(setStation)
  }, [session])

  function set(field, value) {
    setStation((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSave(e) {
    e.preventDefault()
    setMessage('')
    setError('')
    const { id, ...values } = station
    const { error } = await updateStation(id, values)
    if (error) setError(error.message)
    else setMessage('Service information saved. Changes to pickup details need admin approval.')
  }

  if (!station) {
    return (
      <div className="page">
        <h1>My printing service</h1>
        <EmptyState
          title="No service registered yet."
          hint="An administrator creates your service entry and links it to your account."
        />
      </div>
    )
  }

  return (
    <div className="page">
      <h1>My printing service</h1>
      {error && <p className="error-note">{error}</p>}
      {message && <p className="success-note">{message}</p>}
      <form onSubmit={handleSave} className="stack">
        <label>Service name <input value={station.name ?? ''} onChange={(e) => set('name', e.target.value)} /></label>
        <label>Price list / notes <textarea value={station.service_info ?? ''} onChange={(e) => set('service_info', e.target.value)} /></label>
        <label>Operating hours <input value={station.operating_hours ?? ''} onChange={(e) => set('operating_hours', e.target.value)} /></label>
        <label>
          <input
            type="checkbox"
            checked={station.is_available ?? true}
            onChange={(e) => set('is_available', e.target.checked)}
          />
          Visible to students
        </label>
        <Button variant="primary" type="submit">Save</Button>
      </form>
      <p className="empty-note">
        Students contact you directly through WhatsApp. There are no document uploads or
        printing history for personal printing.
      </p>
    </div>
  )
}
