import { pickupImageUrl } from '../../services/locationService.js'
import { ImagePlaceholder } from '../ImagePreview/ImagePreview.jsx'
import './ProviderCard.css'

// Shows a provider's pickup image (provider-specific, else the location's
// default) plus written collection details. Images are uploaded and
// admin-approved; nothing is generated or modified here.
export default function ProviderCard({ station, onPick }) {
  const imageSrc = pickupImageUrl(station)

  return (
    <div className="provider-card">
      <h3>{station.name}</h3>
      <dl className="pickup-details">
        <div><dt>Location</dt><dd>{station.location_name}</dd></div>
        {station.building_name && <div><dt>Building / Hostel</dt><dd>{station.building_name}</dd></div>}
        {station.hostel_block && <div><dt>Block</dt><dd>{station.hostel_block}</dd></div>}
        {station.tower && <div><dt>Tower</dt><dd>{station.tower}</dd></div>}
        {station.floor && <div><dt>Floor</dt><dd>{station.floor}</dd></div>}
        {station.approved_collection_point && (
          <div><dt>Collection point</dt><dd>{station.approved_collection_point}</dd></div>
        )}
      </dl>
      {station.pickup_instructions && (
        <p className="pickup-instructions">{station.pickup_instructions}</p>
      )}
      <div className="provider-card__image">
        {imageSrc
          ? <img src={imageSrc} alt={`Pickup location for ${station.name}`} onClick={() => onPick(station)} style={{ cursor: 'pointer' }} />
          : (
            <div>
              <ImagePlaceholder label="No pickup image yet" />
              <p className="empty-note">Follow the written collection instructions above.</p>
            </div>
          )}
      </div>
    </div>
  )
}
