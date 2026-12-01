import { useEffect, useState } from 'react'
import {
  fetchAllLocations,
  saveLocation,
  deleteLocation,
  updateLocation,
  uploadLocationImage,
  removeLocationImage,
} from '../../../services/locationService.js'
import ImageUpload from '../../../components/ImageUpload/ImageUpload.jsx'
import ImagePreview, { FullscreenImageViewer } from '../../../components/ImagePreview/ImagePreview.jsx'
import Button from '../../../components/Button/Button.jsx'
import './AdminLocation.css'

const EMPTY = {
  id: null,
  name: '',
  description: '',
  building_name: '',
  hostel_block: '',
  tower: '',
  floor: '',
  collection_instructions: '',
  thumbnail_path: null,
  location_image_path: null,
  faculty_printing_enabled: true,
  personal_printing_enabled: true,
  sort_order: 0,
  is_active: true,
}

// Admin Location tab: CRUD, image upload/replace/remove/preview, printing
// type toggles, reordering, activate/deactivate, archive, delete.
// No Google Maps — images are manually designed (Figma) and uploaded.
export default function AdminLocation() {
  const [locations, setLocations] = useState([])
  const [editing, setEditing] = useState(EMPTY)
  const [viewerSrc, setViewerSrc] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  function refresh() {
    fetchAllLocations().then((data) => setLocations(data)).catch((e) => setError(e.message))
  }

  useEffect(refresh, [])

  function set(field, value) {
    setEditing((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSave(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    const { error } = await saveLocation(editing)
    if (error) setError(error.message)
    else {
      setMessage('Location saved.')
      setEditing(EMPTY)
      refresh()
    }
  }

  async function handleDelete(loc) {
    if (!window.confirm(`Delete location "${loc.name}"? Use Archive to keep it.`)) return
    const { error } = await deleteLocation(loc.id)
    if (error) setError(error.message)
    else refresh()
  }

  async function toggle(loc, field) {
    const { error } = await updateLocation(loc.id, { [field]: !loc[field] })
    if (error) setError(error.message)
    else refresh()
  }

  async function move(loc, direction) {
    const delta = direction === 'up' ? -1 : 1
    const { error } = await updateLocation(loc.id, { sort_order: loc.sort_order + delta })
    if (error) setError(error.message)
    else refresh()
  }

  function onImageUploaded(loc, field) {
    return () => refresh()
  }

  return (
    <div className="page">
      <h1>Location management</h1>
      {error && <p className="error-note">{error}</p>}
      {message && <p className="success-note">{message}</p>}

      <section>
        <h2>{editing.id ? 'Edit location' : 'New location'}</h2>
        <form onSubmit={handleSave} className="stack">
          <label>Name <input value={editing.name} onChange={(e) => set('name', e.target.value)} required /></label>
          <label>Description <textarea value={editing.description} onChange={(e) => set('description', e.target.value)} /></label>
          <div className="row">
            <label>Building / Hostel <input value={editing.building_name} onChange={(e) => set('building_name', e.target.value)} /></label>
            <label>Block <input value={editing.hostel_block} onChange={(e) => set('hostel_block', e.target.value)} /></label>
          </div>
          <div className="row">
            <label>Tower <input value={editing.tower} onChange={(e) => set('tower', e.target.value)} /></label>
            <label>Floor <input value={editing.floor} onChange={(e) => set('floor', e.target.value)} /></label>
          </div>
          <label>Collection instructions <textarea value={editing.collection_instructions} onChange={(e) => set('collection_instructions', e.target.value)} /></label>
          <div className="row">
            <label><input type="checkbox" checked={editing.faculty_printing_enabled} onChange={(e) => set('faculty_printing_enabled', e.target.checked)} /> Faculty printing</label>
            <label><input type="checkbox" checked={editing.personal_printing_enabled} onChange={(e) => set('personal_printing_enabled', e.target.checked)} /> Personal printing</label>
            <label><input type="checkbox" checked={editing.is_active} onChange={(e) => set('is_active', e.target.checked)} /> Active</label>
          </div>
          <div className="row">
            <Button variant="primary" type="submit">Save location</Button>
            {editing.id && <Button type="button" onClick={() => setEditing(EMPTY)}>Cancel</Button>}
          </div>
        </form>
      </section>

      <section>
        <h2>All locations</h2>
        {locations.map((loc) => (
          <div key={loc.id} className="provider-card admin-location__card">
            <div className="row row--between">
              <strong>{loc.name}</strong>
              <span className={`badge ${loc.is_active ? 'badge--available' : 'badge--unavailable'}`}>
                {loc.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
            <p>{loc.description}</p>
            <div className="row">
              <Button onClick={() => setEditing(loc)}>Edit</Button>
              <Button onClick={() => move(loc, 'up')}>↑</Button>
              <Button onClick={() => move(loc, 'down')}>↓</Button>
              <Button onClick={() => toggle(loc, 'is_active')}>{loc.is_active ? 'Deactivate' : 'Activate'}</Button>
              <Button onClick={() => toggle(loc, 'is_archived')}>{loc.is_archived ? 'Unarchive' : 'Archive'}</Button>
              <Button variant="danger" onClick={() => handleDelete(loc)}>Delete</Button>
            </div>
            <div className="admin-location__images">
              <div>
                <p>Thumbnail</p>
                <ImagePreview path={loc.thumbnail_path} alt="Thumbnail" onTap={() => setViewerSrc(loc.thumbnail_path)} />
                <ImageUpload
                  path={`${loc.id}/thumbnail.png`}
                  label="Upload / replace thumbnail"
                  onUploaded={onImageUploaded(loc, 'thumbnail_path')}
                  onError={setError}
                />
                {loc.thumbnail_path && <Button onClick={() => removeImage(loc, 'thumbnail_path')}>Remove thumbnail</Button>}
              </div>
              <div>
                <p>Pickup location image</p>
                <ImagePreview path={loc.location_image_path} alt="Pickup image" onTap={() => setViewerSrc(loc.location_image_path)} />
                <ImageUpload
                  path={`${loc.id}/location_image.png`}
                  label="Upload / replace pickup image"
                  onUploaded={onImageUploaded(loc, 'location_image_path')}
                  onError={setError}
                />
                {loc.location_image_path && <Button onClick={() => removeImage(loc, 'location_image_path')}>Remove image</Button>}
              </div>
            </div>
          </div>
        ))}
      </section>
      <FullscreenImageViewer src={viewerSrc} alt="Location image" onClose={() => setViewerSrc(null)} />
    </div>
  )

  async function removeImage(loc, field) {
    const { error } = await removeLocationImage(loc.id, field, loc[field])
    if (error) setError(error.message)
    else refresh()
  }
}
