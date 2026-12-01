import { useEffect, useState } from 'react'
import { useAuth } from '../../../../hooks/useAuth.js'
import { fetchMyStation, updateStation } from '../../../../services/staffService.js'
import { locationImageUrl } from '../../../../services/supabase.js'
import PageHeader from '../../../../components/PageHeader/PageHeader.jsx'
import StatusIndicator from '../../../../components/StatusIndicator/StatusIndicator.jsx'
import AvailabilitySwitch from '../../../../components/AvailabilitySwitch/AvailabilitySwitch.jsx'
import EmptyState from '../../../../components/EmptyState/EmptyState.jsx'
import Button from '../../../../components/Button/Button.jsx'
import { Store, MapPin, Clock, MessageCircle, Eye } from 'lucide-react'
import './PersonalMain.css'

// Personal provider Main: one service-management card. No printing requests,
// no student documents, no history — students contact via WhatsApp directly.
export default function PersonalMain() {
  const { session } = useAuth()
  const [station, setStation] = useState(null)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchMyStation(session.user.id)
      .then((data) => setStation(data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [session])

  async function toggleAvailability(next) {
    setStation((prev) => ({ ...prev, is_available: next }))
    const { error } = await updateStation(station.id, { is_available: next })
    if (error) {
      setError(error.message)
      setStation((prev) => ({ ...prev, is_available: !next }))
    }
  }

  if (loading) return <div className="page"><LoadingPlaceholder /></div>

  if (!station) {
    return (
      <div className="page">
        <PageHeader title="My printing service" />
        <EmptyState
          title="No service registered yet."
          hint="An administrator creates your service entry and links it to your account."
        />
      </div>
    )
  }

  const pickupSrc = locationImageUrl(station.pickup_image_path)

  return (
    <div className="page">
      <PageHeader title="My printing service" />

      <div className="personal-main__card card">
        <div className="row row--between">
          <span className="row"><Store size={18} /> <strong>{station.name}</strong></span>
          <StatusIndicator status={station.is_available ? 'online' : 'offline'} />
        </div>

        <div className="personal-main__switch">
          <AvailabilitySwitch
            checked={station.is_available ?? false}
            onChange={toggleAvailability}
            label={station.is_available ? 'Available to students' : 'Hidden from students'}
          />
        </div>

        <dl className="personal-main__details">
          {station.locations?.name && (
            <div><dt className="row"><MapPin size={13} /> Pickup location</dt><dd>{station.locations.name}</dd></div>
          )}
          {station.approved_collection_point && (
            <div><dt>Collection point</dt><dd>{station.approved_collection_point}</dd></div>
          )}
          {station.operating_hours && (
            <div><dt className="row"><Clock size={13} /> Operating hours</dt><dd>{station.operating_hours}</dd></div>
          )}
          {station.service_info && (
            <div><dt>Prices / capabilities</dt><dd>{station.service_info}</dd></div>
          )}
          {station.whatsapp_number && (
            <div><dt className="row"><MessageCircle size={13} /> WhatsApp</dt><dd>{station.whatsapp_number}</dd></div>
          )}
          <div>
            <dt className="row"><Eye size={13} /> Approval status</dt>
            <dd><StatusIndicator status={station.pickup_submission_status} /></dd>
          </div>
        </dl>

        {pickupSrc && (
          <img className="personal-main__pickup" src={pickupSrc} alt="Registered pickup location" />
        )}

        <p className="empty-note">
          Students contact you directly through WhatsApp. There are no document uploads,
          printing requests or history for personal printing.
        </p>
      </div>

      {message && <p className="success-note">{message}</p>}
      {error && <p className="error-note">{error}</p>}
    </div>
  )
}

function LoadingPlaceholder() {
  return <p className="empty-note">Loading service…</p>
}
