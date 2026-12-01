import LocationCard from '../LocationCard/LocationCard.jsx'
import './LocationCarousel.css'

// Horizontally scrollable location selection carousel.
export default function LocationCarousel({ locations, stationCounts, selectedId, onSelect }) {
  return (
    <div className="location-carousel">
      {locations.map((loc) => (
        <LocationCard
          key={loc.id}
          location={loc}
          stationCount={stationCounts[loc.id] ?? 0}
          selected={selectedId === loc.id}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}
