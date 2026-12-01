import { locationImageUrl } from '../../services/supabase.js'
import { ImagePlaceholder } from '../ImagePreview/ImagePreview.jsx'
import './LocationCard.css'

// One card in the horizontally scrollable location carousel.
export default function LocationCard({ location, stationCount, selected, onSelect }) {
  const thumb = locationImageUrl(location.thumbnail_path)
  return (
    <button
      className={`location-card${selected ? ' location-card--selected' : ''}`}
      onClick={() => onSelect(location)}
    >
      <div className="location-card__thumb">
        {thumb
          ? <img src={thumb} alt={`${location.name} thumbnail`} />
          : <ImagePlaceholder label="Thumbnail" />}
      </div>
      <div className="location-card__info">
        <h3>{location.name}</h3>
        <p>{stationCount} printing provider{stationCount === 1 ? '' : 's'}</p>
        <span className={`badge ${stationCount > 0 ? 'badge--available' : 'badge--unavailable'}`}>
          {stationCount > 0 ? 'Available' : 'No providers'}
        </span>
      </div>
    </button>
  )
}
