import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../../hooks/useAuth.js'
import { fetchLocations, countStationsByLocation, fetchApprovedStations } from '../../../services/locationService.js'
import { submitFacultyDocument } from '../../../services/orderService.js'
import { whatsappUrl } from '../../../services/whatsappService.js'
import { useFullscreenImage } from '../../../components/ImagePreview/ImagePreview.jsx'
import PageHeader from '../../../components/PageHeader/PageHeader.jsx'
import SelectableCard from '../../../components/SelectableCard/SelectableCard.jsx'
import UploadArea from '../../../components/UploadArea/UploadArea.jsx'
import LocationCarousel from '../../../components/LocationCarousel/LocationCarousel.jsx'
import ProviderCard from '../../../components/ProviderCard/ProviderCard.jsx'
import PickupImagePreview from '../../../components/PickupImagePreview/PickupImagePreview.jsx'
import StatusIndicator from '../../../components/StatusIndicator/StatusIndicator.jsx'
import EmptyState from '../../../components/EmptyState/EmptyState.jsx'
import Button from '../../../components/Button/Button.jsx'
import { FileText, Store, Printer, Minus, Plus } from 'lucide-react'
import './StudentUpload.css'

const PAPER_SIZES = ['A4', 'A3']
const COLOURS = ['Black and White', 'Colour']
const SIDES = ['Single-sided', 'Double-sided']

// Student "New Print": one vertically scrollable flow —
// method → (faculty only: upload) → preferences → location → provider →
// pickup image → confirmation. Personal printing never uploads or saves
// anything; it only opens WhatsApp with a prepared message.
export default function StudentUpload() {
  const { session } = useAuth()
  const [method, setMethod] = useState(null) // 'faculty' | 'personal'
  const [files, setFiles] = useState([])
  const [paperSize, setPaperSize] = useState('A4')
  const [colour, setColour] = useState('Black and White')
  const [sides, setSides] = useState('Single-sided')
  const [copies, setCopies] = useState(1)
  const [description, setDescription] = useState('')
  const [locations, setLocations] = useState([])
  const [stationCounts, setStationCounts] = useState({})
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [stations, setStations] = useState(null)
  const [selectedStation, setSelectedStation] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { open, viewer } = useFullscreenImage()

  // Locations supporting the chosen printing method.
  const visibleLocations = useMemo(
    () =>
      locations.filter((loc) =>
        method === 'personal' ? loc.personal_printing_enabled : loc.faculty_printing_enabled
      ),
    [locations, method]
  )

  useEffect(() => {
    Promise.all([fetchLocations(), countStationsByLocation()])
      .then(([locs, counts]) => {
        setLocations(locs)
        setStationCounts(counts)
      })
      .catch((e) => setError(e.message))
  }, [])

  useEffect(() => {
    if (!selectedLocation) return setStations(null)
    setStations('loading')
    fetchApprovedStations(selectedLocation.id)
      .then((rows) => setStations(rows))
      .catch((e) => {
        setError(e.message)
        setStations([])
      })
  }, [selectedLocation])

  function pickMethod(next) {
    setMethod(next)
    setSelectedLocation(null)
    setSelectedStation(null)
    setFiles([])
  }

  function selectLocation(loc) {
    setSelectedLocation((prev) => (prev?.id === loc.id ? null : loc))
    setSelectedStation(null)
  }

  async function confirmFaculty() {
    setError('')
    setMessage('')
    if (files.length === 0) return setError('Add at least one document.')
    if (!selectedStation) return setError('Select a printing provider.')
    setBusy(true)
    let lastError = null
    for (const file of files) {
      const { error } = await submitFacultyDocument({
        studentId: session.user.id,
        stationId: selectedStation.id,
        file,
      })
      if (error) lastError = error
    }
    setBusy(false)
    if (lastError) setError(lastError.message ?? String(lastError))
    else {
      setMessage('Document submitted to the printing station. Check My documents for status.')
      setFiles([])
    }
  }

  function confirmPersonal() {
    setError('')
    if (!selectedStation) return setError('Select a printing provider.')
    const text = [
      `Hello ${selectedStation.name}, I would like to print a document.`,
      `Name: ${session?.user?.email?.split('@')[0] ?? ''}`,
      `Preferences: ${paperSize}, ${colour}, ${sides}, ${copies} cop${copies === 1 ? 'y' : 'ies'}`,
      selectedLocation ? `Pickup location: ${selectedLocation.name}` : '',
      description ? `Notes: ${description}` : '',
      'I will attach my document here.',
    ]
      .filter(Boolean)
      .join('\n')
    const url = whatsappUrl(selectedStation.whatsapp_number, text)
    if (!selectedStation.whatsapp_number) {
      setError('This provider has not added a WhatsApp number yet.')
      return
    }
    window.open(url, '_blank', 'noopener')
  }

  const faculty = method === 'faculty'
  const personal = method === 'personal'

  return (
    <div className="page">
      <PageHeader title="New Print" subtitle="One page — everything in a single scroll" />
      {error && <p className="error-note" role="alert">{error}</p>}
      {message && <p className="success-note" role="status">{message}</p>}

      {/* 1. Printing method */}
      <section className="student-upload__section">
        <h2>1. Printing method</h2>
        <div className="row">
          <SelectableCard
            icon={Printer}
            title="Faculty Printing"
            description="Upload documents to a campus printing station"
            selected={faculty}
            onSelect={() => pickMethod('faculty')}
          />
          <SelectableCard
            icon={Store}
            title="Personal Printing"
            description="Contact a personal provider via WhatsApp"
            selected={personal}
            onSelect={() => pickMethod('personal')}
          />
        </div>
      </section>

      {/* 2. Document upload — faculty only */}
      {faculty && (
        <section className="student-upload__section">
          <h2>2. Documents</h2>
          <UploadArea files={files} onChange={setFiles} onError={setError} />
        </section>
      )}

      {/* 3. Printing preferences */}
      <section className="student-upload__section">
        <h2>{faculty ? '3.' : '2.'} Printing preferences</h2>
        <div className="student-upload__prefs">
          <div className="student-upload__pref-group">
            <p className="empty-note">Paper size</p>
            <div className="row">
              {PAPER_SIZES.map((size) => (
                <SelectableCard key={size} title={size} selected={paperSize === size} onSelect={() => setPaperSize(size)} />
              ))}
            </div>
          </div>
          <div className="student-upload__pref-group">
            <p className="empty-note">Colour</p>
            <div className="row">
              {COLOURS.map((c) => (
                <SelectableCard key={c} title={c} selected={colour === c} onSelect={() => setColour(c)} />
              ))}
            </div>
          </div>
          <div className="student-upload__pref-group">
            <p className="empty-note">Sides</p>
            <div className="row">
              {SIDES.map((s) => (
                <SelectableCard key={s} title={s} selected={sides === s} onSelect={() => setSides(s)} />
              ))}
            </div>
          </div>
          <div className="student-upload__pref-group">
            <p className="empty-note">Copies</p>
            <div className="row student-upload__copies">
              <button type="button" className="student-upload__copy-btn" aria-label="Fewer copies" onClick={() => setCopies((c) => Math.max(1, c - 1))}>
                <Minus size={16} />
              </button>
              <span className="student-upload__copy-count" aria-live="polite">{copies}</span>
              <button type="button" className="student-upload__copy-btn" aria-label="More copies" onClick={() => setCopies((c) => c + 1)}>
                <Plus size={16} />
              </button>
            </div>
          </div>
          <label className="student-upload__desc">
            Additional description (optional)
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Anything the provider should know…"
            />
          </label>
        </div>
      </section>

      {/* 4. Location */}
      <section className="student-upload__section">
        <h2>{faculty ? '4.' : '3.'} Location</h2>
        {visibleLocations.length === 0 ? (
          <EmptyState title="No locations available yet." />
        ) : (
          <LocationCarousel
            locations={visibleLocations}
            stationCounts={stationCounts}
            selectedId={selectedLocation?.id}
            onSelect={selectLocation}
          />
        )}
      </section>

      {/* 5. Providers */}
      {selectedLocation && (
        <section className="student-upload__section">
          <h2>{faculty ? '5.' : '4.'} Printing providers at {selectedLocation.name}</h2>
          {stations === 'loading' && <p className="empty-note">Loading providers…</p>}
          {Array.isArray(stations) && stations.length === 0 && (
            <EmptyState title="No approved providers at this location yet." />
          )}
          {Array.isArray(stations) &&
            stations.map((station) => (
              <div
                key={station.id}
                className={`provider-card student-upload__provider${selectedStation?.id === station.id ? ' student-upload__provider--selected' : ''}`}
              >
                <button
                  type="button"
                  className="student-upload__provider-select"
                  onClick={() => setSelectedStation((prev) => (prev?.id === station.id ? null : station))}
                >
                  <ProviderCard station={station} />
                  <span className="row row--between">
                    <StatusIndicator status={station.is_available ? 'online' : 'offline'} />
                    <span className="empty-note">Tap to {selectedStation?.id === station.id ? 'deselect' : 'select'}</span>
                  </span>
                </button>
              </div>
            ))}
        </section>
      )}

      {/* 6. Pickup image */}
      {selectedStation && (
        <section className="student-upload__section">
          <h2>Pickup location</h2>
          <PickupImagePreview
            station={selectedStation}
            onTap={() =>
              open(
                selectedStation.pickup_image_path || selectedStation.location_image_path,
                `Pickup location for ${selectedStation.name}`
              )
            }
          />
        </section>
      )}

      {/* 7. Confirmation */}
      {selectedStation && (
        <section className="student-upload__section">
          <h2>Confirmation</h2>
          <div className="provider-card">
            <dl className="student-upload__summary">
              <div><dt>Method</dt><dd>{faculty ? 'Faculty printing' : 'Personal printing'}</dd></div>
              {faculty && <div><dt>Documents</dt><dd>{files.length} file{files.length === 1 ? '' : 's'}</dd></div>}
              <div><dt>Preferences</dt><dd>{paperSize}, {colour}, {sides}, ×{copies}</dd></div>
              <div><dt>Provider</dt><dd>{selectedStation.name}</dd></div>
              <div><dt>Pickup</dt><dd>{selectedLocation?.name}</dd></div>
              {description && <div><dt>Notes</dt><dd>{description}</dd></div>}
            </dl>
            {faculty ? (
              <Button variant="primary" className="button--full" disabled={busy} onClick={confirmFaculty}>
                <FileText size={16} /> {busy ? 'Submitting…' : 'Confirm Print Order'}
              </Button>
            ) : (
              <Button variant="primary" className="button--full" onClick={confirmPersonal}>
                Continue to WhatsApp
              </Button>
            )}
            {personal && (
              <p className="empty-note">
                WhatsApp opens with your details prepared — attach your document there. Nothing
                is uploaded or saved on this website.
              </p>
            )}
          </div>
        </section>
      )}
      {viewer}
    </div>
  )
}
