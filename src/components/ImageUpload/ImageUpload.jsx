import { useState } from 'react'
import { uploadLocationImageFile } from '../../services/storageService.js'
import './ImageUpload.css'

const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp']
const MAX_BYTES = 10 * 1024 * 1024 // 10 MB, keeps text/markers readable

// Reusable upload control for location thumbnails and pickup images.
// Validates PNG/JPEG/WebP and size, then reports the uploaded path.
export default function ImageUpload({ path, label, onUploaded, onError }) {
  const [busy, setBusy] = useState(false)

  async function handleChange(event) {
    const file = event.target.files?.[0]
    if (!file) return
    event.target.value = ''
    if (!ACCEPTED.includes(file.type)) {
      onError?.('Only PNG, JPEG or WebP images are allowed.')
      return
    }
    if (file.size > MAX_BYTES) {
      onError?.('Image must be 10 MB or smaller.')
      return
    }
    setBusy(true)
    const { error } = await uploadLocationImageFile(file, path)
    setBusy(false)
    if (error) {
      onError?.(error.message)
      return
    }
    onUploaded?.(path)
  }

  return (
    <div className="image-upload">
      <label className="image-upload__label">{label}</label>
      <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleChange} disabled={busy} />
      {busy && <span className="empty-note">Uploading…</span>}
    </div>
  )
}
