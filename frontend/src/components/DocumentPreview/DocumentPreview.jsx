import { signedDocumentUrl } from '../../services/storageService.js'
import { useState } from 'react'
import './DocumentPreview.css'

// Faculty staff preview: opens a short-lived signed URL for the document.
export default function DocumentPreview({ path, fileName }) {
  const [url, setUrl] = useState(null)
  const [error, setError] = useState('')

  async function open() {
    const signed = await signedDocumentUrl(path)
    if (signed) setUrl(signed)
    else setError('Could not open the document.')
  }

  return (
    <span className="document-preview">
      {url
        ? <a className="button" href={url} target="_blank" rel="noreferrer">Open {fileName}</a>
        : <button className="button" onClick={open}>Preview</button>}
      {error && <span className="error-note"> {error}</span>}
    </span>
  )
}
