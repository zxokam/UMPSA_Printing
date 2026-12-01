import { useEffect, useMemo, useState } from 'react'
import {
  fetchAllLocations,
  saveLocation,
  deleteLocation,
  updateLocation,
  uploadLocationImage,
  removeLocationImage,
} from '../../../services/locationService.js'
import PageHeader from '../../../components/PageHeader/PageHeader.jsx'
import ExpandableCard from '../../../components/ExpandableCard/ExpandableCard.jsx'
import StatusIndicator from '../../../components/StatusIndicator/StatusIndicator.jsx'
import ImageUpload from '../../../components/ImageUpload/ImageUpload.jsx'
import ImagePreview from '../../../components/ImagePreview/ImagePreview.jsx'
import Button from '../../../components/Button/Button.jsx'
import ConfirmationDialog from '../../../components/ConfirmationDialog/ConfirmationDialog.jsx'
import Modal from '../../../components/Modal/Modal.jsx'
import { Plus, Search, Printer, Store, MapPin } from 'lucide-react'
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

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'faculty', label: 'Faculty' },
  { key: 'personal', label: 'Personal' },
]

// Admin Location: expandable location cards with search + type filters,
// image upload/replace/remove, printing toggles, activate/archive/delete.
// All data lives in Supabase; no map services.
export default function AdminLocation() {
  const [locations, setLocations] = useState(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [editing, setEditing] = useState(null) // null | location object (modal)
  const [deleting, setDeleting] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  function refresh() {
    fetchAllLocations().then((data) => setLocations(data)).catch((e) => setError(e.message))
  }

  useEffect(refresh, [])

  const filtered = useMemo(() => {
    if (!locations) return []
    let rows = locations
    if (filter === 'faculty') rows = rows.filter((l) => l.faculty_printing_enabled)
    if (filter === 'personal') rows = rows.filter((l) => l.personal_printing_enabled)
    if (query.trim()) {
      const q = query.trim().toLowerCase()
      rows = rows.filter((l) => (l.name ?? '').toLowerCase().includes(q))
    }
    return rows
  }, [locations, query, filter])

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
      setEditing(null)
      refresh()
    }
  }

  async function handleDeleteConfirmed() {
    const { error } = await deleteLocation(deleting.id)
    if (error) setError(error.message)
    else refresh()
    setDeleting(null)
  }

  async function toggle(loc, field) {
    const { error } = await updateLocation(loc.id, { [field]: !loc[field] })
    if (error) setError(error.message)
    else refresh()
  }

  async function removeImage(loc, field) {
    const { error } = await removeLocationImage(loc.id, field, loc[field])
    if (error) setError(error.message)
    else refresh()
  }

  return (
    <div className="page">
      <PageHeader
        title="Locations"
        actions={
          <Button variant="primary" className="button--sm" onClick={() => setEditing({ ...EMPTY })}>
            <Plus size={14} /> Add Location
          </Button>
        }
      />
      {error && <p className="error-note" role="alert">{error}</p>}
      {message && <p className="success-note">{message}</p>}

      <div className="admin-location__toolbar">
        <div className="admin-location__search">
          <Search size={16} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search locations…"
            aria-label="Search locations"
          />
        </div>
        <div className="filter-row">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              className={`filter-chip${filter === f.key ? ' filter-chip--active' : ''}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {!locations && <p className="empty-note">Loading locations…</p>}
      {locations?.length === 0 && <p className="empty-note">No locations yet. Add the first one.</p>}

      <div className="admin-location__list">
        {filtered.map((loc) => (
          <ExpandableCard
            key={loc.id}
            header={
              <div className="admin-location__head">
                <div className="admin-location__thumb">
                  <ImagePreview path={loc.thumbnail_path} alt={`${loc.name} thumbnail`} />
                </div>
                <div className="admin-location__info">
                  <strong>{loc.name}</strong>
                  <span className="row admin-location__types">
                    {loc.faculty_printing_enabled && <span className="row admin-location__type"><Printer size={12} /> Faculty</span>}
                    {loc.personal_printing_enabled && <span className="row admin-location__type"><Store size={12} /> Personal</span>}
                    {loc.is_archived && <span className="badge badge--neutral">Archived</span>}
                  </span>
                  <span className="empty-note"><MapPin size={12} /> {loc.building_name || '—'}</span>
                </div>
                <StatusIndicator status={loc.is_active ? 'active' : 'inactive'} />
              </div>
            }
          >
            <div className="admin-location__body">
              <div className="row">
                <Button className="button--sm" onClick={() => setEditing({ ...loc })}>Edit location</Button>
                <Button className="button--sm" onClick={() => toggle(loc, 'is_active')}>
                  {loc.is_active ? 'Deactivate' : 'Activate'}
                </Button>
                <Button className="button--sm" onClick={() => toggle(loc, 'is_archived')}>
                  {loc.is_archived ? 'Unarchive' : 'Archive'}
                </Button>
                <Button className="button--sm" variant="danger" onClick={() => setDeleting(loc)}>Delete</Button>
              </div>

              <div className="admin-location__images">
                <div>
                  <p className="personal-profile__label">Thumbnail</p>
                  <ImagePreview path={loc.thumbnail_path} alt="Thumbnail" />
                  <ImageUpload
                    path={`${loc.id}/thumbnail.png`}
                    label="Upload thumbnail"
                    onUploaded={refresh}
                    onError={setError}
                  />
                  {loc.thumbnail_path && (
                    <Button className="button--sm" onClick={() => removeImage(loc, 'thumbnail_path')}>Remove thumbnail</Button>
                  )}
                </div>
                <div>
                  <p className="personal-profile__label">Pickup location image</p>
                  <ImagePreview path={loc.location_image_path} alt="Pickup image" />
                  <ImageUpload
                    path={`${loc.id}/location_image.png`}
                    label="Upload pickup image"
                    onUploaded={refresh}
                    onError={setError}
                  />
                  {loc.location_image_path && (
                    <Button className="button--sm" onClick={() => removeImage(loc, 'location_image_path')}>Remove image</Button>
                  )}
                </div>
              </div>

              <div className="row">
                <Button className="button--sm" onClick={() => toggle(loc, 'faculty_printing_enabled')}>
                  Faculty printing: {loc.faculty_printing_enabled ? 'on' : 'off'}
                </Button>
                <Button className="button--sm" onClick={() => toggle(loc, 'personal_printing_enabled')}>
                  Personal printing: {loc.personal_printing_enabled ? 'on' : 'off'}
                </Button>
              </div>
              <p className="empty-note">
                Printing stations are managed from each station's profile or the Users tab;
                per-location station management UI arrives with the station admin screen.
              </p>
            </div>
          </ExpandableCard>
        ))}
      </div>

      {editing && (
        <Modal title={editing.id ? 'Edit location' : 'New location'} onClose={() => setEditing(null)}>
          <form onSubmit={handleSave} className="stack">
            <label>Name <input value={editing.name} onChange={(e) => set('name', e.target.value)} required /></label>
            <label>Description <textarea rows={2} value={editing.description ?? ''} onChange={(e) => set('description', e.target.value)} /></label>
            <label>Building / Hostel <input value={editing.building_name ?? ''} onChange={(e) => set('building_name', e.target.value)} /></label>
            <div className="row">
              <label>Block <input value={editing.hostel_block ?? ''} onChange={(e) => set('hostel_block', e.target.value)} /></label>
              <label>Tower <input value={editing.tower ?? ''} onChange={(e) => set('tower', e.target.value)} /></label>
              <label>Floor <input value={editing.floor ?? ''} onChange={(e) => set('floor', e.target.value)} /></label>
            </div>
            <label>Collection instructions <textarea rows={3} value={editing.collection_instructions ?? ''} onChange={(e) => set('collection_instructions', e.target.value)} /></label>
            <div className="row">
              <label><input type="checkbox" checked={!!editing.faculty_printing_enabled} onChange={(e) => set('faculty_printing_enabled', e.target.checked)} /> Faculty printing</label>
              <label><input type="checkbox" checked={!!editing.personal_printing_enabled} onChange={(e) => set('personal_printing_enabled', e.target.checked)} /> Personal printing</label>
              <label><input type="checkbox" checked={!!editing.is_active} onChange={(e) => set('is_active', e.target.checked)} /> Active</label>
            </div>
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <Button type="button" onClick={() => setEditing(null)}>Cancel</Button>
              <Button variant="primary" type="submit">Save location</Button>
            </div>
          </form>
        </Modal>
      )}

      <ConfirmationDialog
        open={deleting !== null}
        title="Delete location"
        message={`Delete "${deleting?.name}" permanently? Use Archive instead to keep it.`}
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleting(null)}
        onConfirm={handleDeleteConfirmed}
      />
    </div>
  )
}
