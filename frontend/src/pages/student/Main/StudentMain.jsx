import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../../hooks/useAuth.js'
import { fetchMyDocuments } from '../../../services/orderService.js'
import { signedDocumentUrl } from '../../../services/storageService.js'
import PageHeader from '../../../components/PageHeader/PageHeader.jsx'
import ExpandableCard from '../../../components/ExpandableCard/ExpandableCard.jsx'
import DocumentCarousel from '../../../components/DocumentCarousel/DocumentCarousel.jsx'
import StatusIndicator from '../../../components/StatusIndicator/StatusIndicator.jsx'
import EmptyState from '../../../components/EmptyState/EmptyState.jsx'
import LoadingState from '../../../components/LoadingState/LoadingState.jsx'
import Button from '../../../components/Button/Button.jsx'
import { FileText, Download, MapPin, FileStack } from 'lucide-react'
import './StudentMain.css'

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
]
const ACTIVE = ['submitted', 'printing', 'ready']
const COMPLETED = ['collected']

// Student Main: the student's faculty printing documents and history.
// One uploaded file = one document card (the database stores per-file orders).
// Personal WhatsApp printing is intentionally not shown here — it has no history.
export default function StudentMain() {
  const { session } = useAuth()
  const [docs, setDocs] = useState(null)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchMyDocuments(session.user.id).then(({ data, error }) => {
      if (error) setError(error.message)
      else setDocs(data ?? [])
    })
  }, [session])

  const filtered = useMemo(() => {
    if (!docs) return []
    if (filter === 'active') return docs.filter((d) => ACTIVE.includes(d.status))
    if (filter === 'completed') return docs.filter((d) => COMPLETED.includes(d.status))
    return docs
  }, [docs, filter])

  async function handleDownload(path) {
    const url = await signedDocumentUrl(path)
    if (url) window.open(url, '_blank', 'noopener')
    else setError('Could not generate a download link.')
  }

  return (
    <div className="page">
      <PageHeader title="My documents" subtitle="Faculty printing documents and history" />

      <div className="filter-row" role="tablist" aria-label="Filter documents">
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

      {error && <p className="error-note" role="alert">{error}</p>}
      {!docs && !error && <LoadingState />}
      {docs?.length === 0 && (
        <EmptyState
          title="No documents yet."
          hint="Use the New Print tab to submit your first faculty printing document."
        />
      )}
      {docs?.length > 0 && filtered.length === 0 && (
        <EmptyState title="Nothing in this filter." />
      )}

      <div className="card-grid student-main__grid">
        {filtered.map((doc) => (
          <ExpandableCard
            key={doc.id}
            className="student-main__card"
            header={
              <div className="student-main__card-head">
                <div className="student-main__thumb">
                  <FileText size={26} />
                </div>
                <span className="student-main__filename" title={doc.file_name}>{doc.file_name}</span>
                <span className="student-main__meta">
                  <MapPin size={12} /> {doc.printing_stations?.name ?? '—'}
                </span>
                <StatusIndicator status={doc.status} />
              </div>
            }
          >
            <div className="student-main__detail">
              <DocumentCarousel
                docs={[doc]}
                renderSlide={(d) => (
                  <div className="doc-carousel__slide-frame">
                    <FileText size={34} />
                    <span className="doc-carousel__filename">{d.file_name}</span>
                  </div>
                )}
              />
              <dl className="student-main__prefs">
                <div><dt>Location</dt><dd>{doc.printing_stations?.locations?.name ?? doc.printing_stations?.name ?? '—'}</dd></div>
                <div><dt>Status</dt><dd><StatusIndicator status={doc.status} /></dd></div>
                <div><dt>Submitted</dt><dd>{new Date(doc.created_at).toLocaleDateString()}</dd></div>
              </dl>
              <p className="empty-note">
                Printing preferences are chosen at upload time and shown to the printing
                station; per-order preference storage is not saved in the current schema.
              </p>
              <Button className="button--full" onClick={() => handleDownload(doc.storage_path)}>
                <Download size={16} /> Download
              </Button>
            </div>
          </ExpandableCard>
        ))}
      </div>
    </div>
  )
}
