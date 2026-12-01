import { useRef, useState } from 'react'
import { UploadCloud, FileText, X } from 'lucide-react'
import './UploadArea.css'

const MAX_BYTES = 20 * 1024 * 1024
const ACCEPT = '.pdf,.doc,.docx,.ppt,.pptx,image/*'

// Drag-and-drop + browse upload area with a removable file list.
// `multiple` enables several documents (faculty printing).
export default function UploadArea({ files = [], onChange, multiple = true, onError }) {
  const inputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)

  function addFiles(list) {
    const incoming = Array.from(list ?? [])
    const tooBig = incoming.find((f) => f.size > MAX_BYTES)
    if (tooBig) {
      onError?.(`"${tooBig.name}" is larger than 20 MB.`)
      return
    }
    onChange?.(multiple ? [...files, ...incoming] : incoming.slice(0, 1))
  }

  function removeAt(index) {
    onChange?.(files.filter((_, i) => i !== index))
  }

  return (
    <div className="upload-area">
      <div
        className={`upload-area__dropzone${dragOver ? ' upload-area__dropzone--over' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files) }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click() }}
        aria-label="Upload documents"
      >
        <UploadCloud size={28} className="upload-area__icon" />
        <p className="upload-area__text">Drag &amp; drop documents here</p>
        <button type="button" className="button button--sm" onClick={(e) => { e.stopPropagation(); inputRef.current?.click() }}>
          Select files
        </button>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          multiple={multiple}
          hidden
          onChange={(e) => { addFiles(e.target.files); e.target.value = '' }}
        />
      </div>

      {files.length > 0 && (
        <ul className="upload-area__list">
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`} className="upload-area__file">
              <FileText size={18} className="upload-area__file-icon" />
              <span className="upload-area__file-name">{file.name}</span>
              <span className="upload-area__file-size">{(file.size / 1024).toFixed(0)} KB</span>
              <button type="button" className="upload-area__remove" aria-label={`Remove ${file.name}`} onClick={() => removeAt(index)}>
                <X size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
