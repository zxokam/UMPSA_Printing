export default function EmptyState({ title, hint }) {
  return (
    <div className="empty-state">
      {title && <p className="empty-state__title">{title}</p>}
      {hint && <p className="empty-note">{hint}</p>}
    </div>
  )
}
