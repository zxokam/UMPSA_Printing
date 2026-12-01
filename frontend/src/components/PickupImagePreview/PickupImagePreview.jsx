import { pickupImageUrl } from '../../services/locationService.js'
import { ImagePlaceholder } from '../ImagePreview/ImagePreview.jsx'
import './PickupImagePreview.css'

// Selected provider's custom pickup image with tap-to-enlarge (fullscreen
// viewer owned by the page). Falls back to the location's default image, then
// a neutral placeholder. No map services — uploaded images only.
export default function PickupImagePreview({ station, alt, onTap }) {
  const src = pickupImageUrl(station)
  return (
    <div className="pickup-image">
      {src ? (
        <img
          className="pickup-image__img"
          src={src}
          alt={alt ?? `Pickup location for ${station.name}`}
          onClick={onTap}
          style={onTap ? { cursor: 'zoom-in' } : undefined}
        />
      ) : (
        <ImagePlaceholder label="No pickup image yet" />
      )}
      {station.pickup_instructions && (
        <p className="pickup-image__instructions">{station.pickup_instructions}</p>
      )}
    </div>
  )
}
