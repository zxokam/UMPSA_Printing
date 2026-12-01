import { useEffect, useState } from 'react'
import { useAuth } from '../../../hooks/useAuth.js'
import { fetchApprovedStationsFlat } from '../../../services/staffService.js'
import { submitFacultyDocument } from '../../../services/orderService.js'
import { providerContactUrl } from '../../../services/whatsappService.js'
import Button from '../../../components/Button/Button.jsx'
import EmptyState from '../../../components/EmptyState/EmptyState.jsx'
import './StudentUpload.css'

// Student "New Print" screen: faculty document upload + personal printing via
// WhatsApp Click-to-Chat (no uploads, no history for personal printing).
export default function StudentUpload() {
  const { session } = useAuth()
  const [facultyStations, setFacultyStations] = useState([])
  const [personalStations, setPersonalStations] = useState([])
  const [stationId, setStationId] = useState('')
  const [file, setFile] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchApprovedStationsFlat().then(({ data, error }) => {
      if (error) return setError(error.message)
      setFacultyStations((data ?? []).filter((s) => s.station_type === 'faculty'))
      setPersonalStations((data ?? []).filter((s) => s.station_type === 'personal'))
    })
  }, [])

  async function handleUpload(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    if (!file || !stationId) {
      setError('Choose a faculty printing station and a document.')
      return
    }
    const { error } = await submitFacultyDocument({
      studentId: session.user.id,
      stationId,
      file,
    })
    if (error) setError(error.message ?? String(error))
    else {
      setMessage('Document submitted to the faculty printing station.')
      setFile(null)
    }
  }

  return (
    <div className="page">
      <h1>New Print</h1>
      {error && <p className="error-note">{error}</p>}
      {message && <p className="success-note">{message}</p>}

      <section>
        <h2>Faculty printing</h2>
        <p>Upload a document to an approved faculty printing station.</p>
        <form onSubmit={handleUpload} className="stack">
          <label>
            Faculty station
            <select value={stationId} onChange={(e) => setStationId(e.target.value)}>
              <option value="">Select a station…</option>
              {facultyStations.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} — {s.locations?.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Document
            <input
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx,image/*"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </label>
          <Button variant="primary" type="submit">Submit document</Button>
        </form>
      </section>

      <section>
        <h2>Personal printing</h2>
        <p>
          Personal providers are contacted directly through WhatsApp. No documents are uploaded
          and no history is stored.
        </p>
        {personalStations.length === 0 && <EmptyState title="No personal providers available yet." />}
        <ul className="provider-list student-upload__personal">
          {personalStations.map((s) => (
            <li key={s.id} className="provider-card">
              <strong>{s.name}</strong>
              <span> — {s.locations?.name}</span>
              {s.approved_collection_point && <p>Collection point: {s.approved_collection_point}</p>}
              {s.pickup_instructions && <p>{s.pickup_instructions}</p>}
              {s.whatsapp_number && (
                <Button
                  variant="primary"
                  as="a"
                  href={providerContactUrl(s.name, s.whatsapp_number)}
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp
                </Button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
