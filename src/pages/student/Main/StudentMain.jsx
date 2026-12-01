import { useState } from 'react'
import { useLocations } from '../../../hooks/useLocations.js'
import { fetchApprovedStations } from '../../../services/locationService.js'
import { useFullscreenImage } from '../../../components/ImagePreview/ImagePreview.jsx'
import LocationCarousel from '../../../components/LocationCarousel/LocationCarousel.jsx'
import ProviderCard from '../../../components/ProviderCard/ProviderCard.jsx'
import EmptyState from '../../../components/EmptyState/EmptyState.jsx'
import './StudentMain.css'

// Student Main: pick a location, see approved providers, then the pickup info.
export default function StudentMain() {
  const { locations, stationCounts, error } = useLocations()
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [stations, setStations] = useState([])
  const [selectedStation, setSelectedStation] = useState(null)
  const { open, viewer } = useFullscreenImage()

  async function handleSelectLocation(loc) {
    setSelectedLocation(loc)
    setSelectedStation(null)
    setStations([])
    try {
      setStations(await fetchApprovedStations(loc.id))
    } catch (e) {
      setError(e.message)
    }
  }

  function handlePickStation(station) {
    setSelectedStation(station)
    open(station.pickup_image_path || station.location_image_path, `Pickup location for ${station.name}`)
  }

  return (
    <div className="page">
      <h1>Find a printing provider</h1>
      {error && <p className="error-note">{error}</p>}

      <LocationCarousel
        locations={locations}
        stationCounts={stationCounts}
        selectedId={selectedLocation?.id}
        onSelect={handleSelectLocation}
      />

      {selectedLocation && !selectedStation && (
        <section>
          <h2>Printing providers at {selectedLocation.name}</h2>
          {stations.length === 0
            ? <EmptyState title="No approved printing providers at this location yet." />
            : stations.map((s) => (
              <button key={s.id} className="student-main__provider" onClick={() => handlePickStation(s)}>
                <strong>{s.name}</strong>
                {s.approved_collection_point && <span> — {s.approved_collection_point}</span>}
              </button>
            ))}
        </section>
      )}

      {selectedStation && (
        <>
          <section className="pickup-information">
            <h2>Pickup information</h2>
            <ProviderCard station={selectedStation} onPick={handlePickStation} />
          </section>
          <button className="button" onClick={() => setSelectedStation(null)}>← Back to providers</button>
        </>
      )}
      {viewer}
    </div>
  )
}
