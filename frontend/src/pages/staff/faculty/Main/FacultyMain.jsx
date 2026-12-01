import { useEffect, useMemo, useState } from 'react'
import { fetchPrintDocuments, updateDocumentStatus } from '../../../../services/orderService.js'
import { signedDocumentUrl } from '../../../../services/storageService.js'
import { useAuth } from '../../../../hooks/useAuth.js'
import { fetchMyStation } from '../../../../services/staffService.js'
import PageHeader from '../../../../components/PageHeader/PageHeader.jsx'
import ExpandableCard from '../../../../components/ExpandableCard/ExpandableCard.jsx'
import DocumentCarousel from '../../../../components/DocumentCarousel/DocumentCarousel.jsx'
import StackedDocumentCard from '../../../../components/StackedDocumentCard/StackedDocumentCard.jsx'
import StatusIndicator from '../../../../components/StatusIndicator/StatusIndicator.jsx'
import EmptyState from '../../../../components/EmptyState/EmptyState.jsx'
import LoadingState from '../../../../components/LoadingState/LoadingState.jsx'
import Button from '../../../../components/Button/Button.jsx'
import ConfirmationDialog from '../../../../components/ConfirmationDialog/ConfirmationDialog.jsx'
import { MapPin, FileText, Download, CheckCircle2, XCircle } from 'lucide-react'
import './FacultyMain.css'

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'submitted', label: 'New' },
  { key: 'printing', label: 'Printing' },
  { key: 'ready', label: 'Ready' },
  { key: 'collected', label: 'Completed' },
]

// Faculty staff Main: printing queue as individual expandable order cards
// (never tables). RLS limits results to the signed-in staff member's station.
export default function FacultyMain() {
  const { session } = useAuth()
  const [docs, setDocs] = useState(null)
  const [station, setStation] = useState(null)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [declining, setDeclining] = useState(null)

  useEffect(() => {
    fetchPrintDocuments().then(({ data, error }) => {
      if (error) setError(error.message)
      else setDocs(data ?? [])
    })
    fetchMyStation(session.user.id).then(setStation)
  }, [session])

  const filtered = useMemo(() => {
    if (!docs) return []
    return filter === 'all' ? docs : docs.filter((d) => d.status === filter)
  }, [docs, filter])

  const pending = docs?.filter((d) => d.status === 'submitted').length ?? 0

  async function setStatus(docId, status) {
    const { error } = await updateDocumentStatus(docId, status)
    if (!error) setDocs((prev) => prev.map((d) => (d.id === docId ? { ...d, status } : d)))
    else setError(error.message)
  }

  async function download(path) {
    const url = await signedDocumentUrl(path)
    if (url) window.open(url, '_blank', 'noopener')
    else setError('Could not generate a download link.')
  }

  return (
    <div className="page">
      <PageHeader title="Printing queue" />

      <div className="faculty-main__station card">
        <div className="row row--between">
          <span className="row"><MapPin size={16} /> <strong>{station?.name ?? 'No station assigned'}</strong></span>
          <StatusIndicator status={station?.is_available ? 'online' : 'offline'} />
        </div>
        <p className="empty-note">{pending} pending order{pending === 1 ? '' : 's'}</p>
      </div>

      <div className="filter-row" role="tablist" aria-label="Filter orders">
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
      {docs?.length === 0 && <EmptyState title="No documents submitted yet." />}
      {docs?.length > 0 && filtered.length === 0 && <EmptyState title="Nothing in this filter." />}

      <div className="faculty-main__list">
        {filtered.map((doc) => (
          <ExpandableCard
            key={doc.id}
            header={
              <StackedDocumentCard
                docs={[doc]}
                header={
                  <div className="faculty-main__card-head">
                    <div className="faculty-main__thumb"><FileText size={22} /></div>
                    <div className="faculty-main__card-info">
                      <span className="faculty-main__ref">#{doc.id.slice(0, 8)}</span>
                      <strong className="faculty-main__student">
                        {doc.profiles?.full_name || doc.profiles?.username || 'Student'}
                      </strong>
                      <span className="faculty-main__filename" title={doc.file_name}>{doc.file_name}</span>
                    </div>
                    <StatusIndicator status={doc.status} />
                  </div>
                }
              />
            }
          >
            <FacultyOrderDetail doc={doc} onStatus={setStatus} onDownload={download} onDecline={() => setDeclining(doc.id)} />
          </ExpandableCard>
        ))}
      </div>

      <ConfirmationDialog
        open={declining !== null}
        title="Decline order"
        message="Mark this document as collected and remove it from your active queue? The student keeps their copy."
        confirmLabel="Decline"
        danger
        onCancel={() => setDeclining(null)}
        onConfirm={() => {
          setStatus(declining, 'collected')
          setDeclining(null)
        }}
      />
    </div>
  )
}

function FacultyOrderDetail({ doc, onStatus, onDownload, onDecline }) {
  const active = doc.status === 'submitted'
  return (
    <div className="faculty-main__detail">
      <DocumentCarousel
        docs={[doc]}
        renderSlide={(d) => (
          <div className="doc-carousel__slide-frame">
            <FileText size={34} />
            <span className="doc-carousel__filename">{d.file_name}</span>
          </div>
        )}
      />
      <dl className="faculty-main__reqs">
        <div><dt>Student</dt><dd>{doc.profiles?.full_name || doc.profiles?.username || '—'}</dd></div>
        <div><dt>Station</dt><dd>{doc.printing_stations?.name ?? '—'}</dd></div>
        <div><dt>Submitted</dt><dd>{new Date(doc.created_at).toLocaleString()}</dd></div>
      </dl>
      <p className="empty-note">
        Paper size, colour, sides and copy counts are not stored in the current schema —
        the student communicates special requirements through the description once preference
        columns are added.
      </p>
      <div className="row">
        <Button className="button--sm" onClick={() => onDownload(doc.storage_path)}>
          <Download size={14} /> Download Current File
        </Button>
      </div>
      {active ? (
        <div className="row">
          <Button variant="danger" className="button--sm" onClick={onDecline}>
            <XCircle size={14} /> Decline Order
          </Button>
          <Button variant="primary" className="button--sm" onClick={() => onStatus(doc.id, 'printing')}>
            <CheckCircle2 size={14} /> Accept Order
          </Button>
        </div>
      ) : (
        <div className="row">
          <Button className="button--sm" onClick={() => onStatus(doc.id, 'printing')}>Printing</Button>
          <Button className="button--sm" onClick={() => onStatus(doc.id, 'ready')}>Ready</Button>
          <Button className="button--sm" onClick={() => onStatus(doc.id, 'collected')}>Collected</Button>
        </div>
      )}
    </div>
  )
}
