import './DocumentCard.css'

// One document card in the faculty printing queue.
// `stacked` renders the next card peeking underneath (stacked-cards effect).
export default function DocumentCard({ doc, stacked, children }) {
  return (
    <div className={`document-card${stacked ? ' document-card--stacked' : ''}`}>
      <div className="document-card__body">
        <strong>{doc.file_name}</strong>
        <p>
          {doc.profiles?.full_name || doc.profiles?.username} — {doc.printing_stations?.name}
        </p>
        <span className="badge badge--available">{doc.status}</span>
        {children}
      </div>
    </div>
  )
}
