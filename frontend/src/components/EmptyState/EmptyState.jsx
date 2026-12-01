import { assets } from '../../assets/assets.js'

// Empty-state panel with a replaceable illustration from
// src/assets/placeholders/empty-state.svg (swap that file to rebrand).
export default function EmptyState({ title, hint }) {
  return (
    <div className="empty-state">
      <img src={assets.emptyState} alt="" className="empty-state__img" />
      {title && <p className="empty-state__title">{title}</p>}
      {hint && <p className="empty-note">{hint}</p>}
    </div>
  )
}
