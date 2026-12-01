import DocumentCard from '../DocumentCard/DocumentCard.jsx'
import './StackedCards.css'

// Renders documents as a stacked deck (most recent on top, older cards peeking).
export default function StackedCards({ docs, renderActions }) {
  return (
    <div className="stacked-cards">
      {docs.map((doc, index) => (
        <DocumentCard key={doc.id} doc={doc} stacked={index > 0}>
          {renderActions?.(doc)}
        </DocumentCard>
      ))}
    </div>
  )
}
