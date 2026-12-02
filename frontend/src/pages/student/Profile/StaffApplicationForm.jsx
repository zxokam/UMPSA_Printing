import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../../hooks/useAuth.js'
import { fetchLocations } from '../../../services/locationService.js'
import { submitStaffApplication } from '../../../services/staffService.js'
import Modal from '../../../components/Modal/Modal.jsx'
import Button from '../../../components/Button/Button.jsx'
import Input from '../../../components/Input/Input.jsx'
import SelectableCard from '../../../components/SelectableCard/SelectableCard.jsx'
import { Printer, Store } from 'lucide-react'
import './StaffApplicationForm.css'

// Staff application form opened from Student Profile → "Become a Printing Staff".
// Pre-fills the signed-in account; no new username/email/password. Faculty and
// personal applicants pick different fields. Location options come from the
// admin-managed locations table.
export default function StaffApplicationForm({ profile, onClose, onSubmitted }) {
  const { session } = useAuth()
  const [staffType, setStaffType] = useState(null)
  const [locations, setLocations] = useState([])
  const [form, setForm] = useState({
    whatsapp_number: profile?.whatsapp_number ?? '',
    assigned_faculty: '',
    preferred_station: '',
    service_name: '',
    preferred_location_ids: [],
    reason: '',
  })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    fetchLocations().then(setLocations).catch(() => setLocations([]))
  }, [])

  function set(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function toggleLocation(id) {
    set('preferred_location_ids', (prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  function validate() {
    const next = {}
    if (!staffType) next.staff_type = 'Choose faculty or personal staff.'
    if (!form.whatsapp_number.trim()) next.whatsapp_number = 'WhatsApp number is required for staff contact.'
    if (staffType === 'faculty' && !form.assigned_faculty.trim()) {
      next.assigned_faculty = 'Assigned faculty is required.'
    }
    if (staffType === 'personal' && !form.service_name.trim()) {
      next.service_name = 'Printing service name is required.'
    }
    if (staffType === 'personal' && form.preferred_location_ids.length === 0) {
      next.preferred_location_ids = 'Pick at least one service location.'
    }
    return next
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setBusy(true)
    const { error } = await submitStaffApplication({
      staff_type: staffType,
      whatsapp_number: form.whatsapp_number,
      assigned_faculty: form.assigned_faculty,
      preferred_station: form.preferred_station,
      service_name: form.service_name,
      preferred_location_ids: form.preferred_location_ids,
      reason: form.reason,
    })
    setBusy(false)
    if (error) setError(error.message)
    else onSubmitted()
  }

  const faculty = staffType === 'faculty'
  const personal = staffType === 'personal'

  return (
    <Modal title="Staff application" onClose={onClose}>
      <div className="staff-app">
        <p className="empty-note">
          Applying as <strong>@{profile?.username}</strong> ({profile?.full_name || 'your account'}).
          No new account needed — staff permissions attach to this account.
        </p>

        <div className="staff-app__types">
          <SelectableCard
            icon={Printer}
            title="Faculty Staff"
            description="Run a faculty printing station on campus"
            selected={faculty}
            onSelect={() => setStaffType('faculty')}
          />
          <SelectableCard
            icon={Store}
            title="Personal Staff"
            description="Offer personal printing via WhatsApp"
            selected={personal}
            onSelect={() => setStaffType('personal')}
          />
        </div>
        {errors.staff_type && <p className="input__error" role="alert">{errors.staff_type}</p>}

        {staffType && (
          <form onSubmit={handleSubmit} className="stack">
            <Input
              label="WhatsApp number"
              type="tel"
              value={form.whatsapp_number}
              onChange={(e) => set('whatsapp_number', e.target.value)}
              error={errors.whatsapp_number}
              placeholder="e.g. 60123456789"
            />

            {faculty && (
              <>
                <Input
                  label="Assigned faculty"
                  value={form.assigned_faculty}
                  onChange={(e) => set('assigned_faculty', e.target.value)}
                  error={errors.assigned_faculty}
                  placeholder="e.g. Faculty of Mechanical Engineering"
                />
                <Input
                  label="Printing station name (optional)"
                  value={form.preferred_station}
                  onChange={(e) => set('preferred_station', e.target.value)}
                  placeholder="e.g. FKP Printing Corner"
                />
              </>
            )}

            {personal && (
              <>
                <Input
                  label="Printing service name"
                  value={form.service_name}
                  onChange={(e) => set('service_name', e.target.value)}
                  error={errors.service_name}
                  placeholder="e.g. Siti Printing Service"
                />
                <div className="staff-app__locations">
                  <p className="staff-app__label">Preferred service locations</p>
                  <div className="staff-app__loc-list">
                    {locations.map((loc) => (
                      <label key={loc.id} className="staff-app__loc">
                        <input
                          type="checkbox"
                          checked={form.preferred_location_ids.includes(loc.id)}
                          onChange={() => toggleLocation(loc.id)}
                        />
                        {loc.name}
                      </label>
                    ))}
                    {locations.length === 0 && <span className="empty-note">No locations available yet.</span>}
                  </div>
                  {errors.preferred_location_ids && (
                    <p className="input__error" role="alert">{errors.preferred_location_ids}</p>
                  )}
                </div>
              </>
            )}

            <label className="staff-app__reason">
              Reason for application
              <textarea
                rows={3}
                value={form.reason}
                onChange={(e) => set('reason', e.target.value)}
                placeholder="Tell the administrator why you want to be staff…"
              />
            </label>

            {error && <p className="error-note" role="alert">{error}</p>}

            <div className="row staff-app__actions">
              <Button type="button" onClick={onClose}>Cancel</Button>
              <Button variant="primary" type="submit" disabled={busy}>
                {busy ? 'Submitting…' : 'Submit application'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  )
}
