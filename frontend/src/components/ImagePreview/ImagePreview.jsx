import { useState, useEffect } from 'react'
import { locationImageUrl } from '../../services/supabase.js'
import { assets } from '../../assets/assets.js'
import './ImagePreview.css'

// Neutral placeholder while the project owner prepares Figma designs.
// Uses the replaceable placeholder image from src/assets/placeholders/.
export function ImagePlaceholder({ label = 'Location image placeholder' }) {
  return (
    <div className="img-placeholder" role="img" aria-label={label}>
      <img src={assets.imagePlaceholder} alt="" className="img-placeholder__img" />
      <span>{label}</span>
      <small>Upload via Admin → Location</small>
    </div>
  )
}

// Displays an uploaded location image by storage path (aspect ratio preserved).
export default function ImagePreview({ path, alt = 'Location image', onTap }) {
  const src = locationImageUrl(path)
  if (!src) return <ImagePlaceholder label={alt} />
  return (
    <img
      className="location-image-preview"
      src={src}
      alt={alt}
      onClick={onTap}
      style={onTap ? { cursor: 'pointer' } : undefined}
    />
  )
}

// Fullscreen tap-to-view viewer; image keeps its original aspect ratio.
export function FullscreenImageViewer({ src, alt, onClose }) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!src || !visible) return null
  return (
    <div className="fullscreen-viewer" onClick={onClose}>
      <div className="fullscreen-viewer__scroll">
        <img src={src} alt={alt} onClick={(e) => e.stopPropagation()} />
      </div>
      <button className="fullscreen-viewer__close" onClick={onClose}>Close ✕</button>
    </div>
  )
}

// Convenience hook: open(path, alt) shows the fullscreen viewer.
export function useFullscreenImage() {
  const [image, setImage] = useState(null)
  const open = (path, alt) => {
    const src = locationImageUrl(path)
    if (src) setImage({ src, alt })
  }
  const close = () => setImage(null)
  const viewer = image ? (
    <FullscreenImageViewer src={image.src} alt={image.alt} onClose={close} />
  ) : null
  return { open, close, viewer }
}
