import DocumentCard from '../DocumentCard/DocumentCard.jsx'
import './StackedDocumentCard.css'

// One order card: shows the top document with stacked "layers" peeking
// underneath when the order holds multiple documents.
export default function StackedDocumentCard({ docs, header, children }) {
  const layers = Math.min((docs?.length ?? 1) - 1, 2)
  return (
    <div className="stacked-doc-card">
      <span className="stacked-doc-card__layer stacked-doc-card__layer--2" aria-hidden="true" />
      <span className="stacked-doc-card__layer stacked-doc-card__layer--1" aria-hidden="true" />
      <div className="stacked-doc-card__front">
        {header}
        {children}
        {layers > 0 && (
          <span className="stacked-doc-card__badge">+{docs.length - 1} more document{docs.length > 2 ? 's' : ''}</span>
        )}
      </div>
    </div>
  )
}

// Re-exported so pages can import both from one place.
export { DocumentCard }
