import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import './ExpandableCard.css'

// Card that expands on tap to reveal `children`.
export default function ExpandableCard({ header, expanded, onToggle, children, className = '' }) {
  const [internalOpen, setInternalOpen] = useState(false)
  const open = expanded ?? internalOpen
  const toggle = onToggle ?? (() => setInternalOpen((v) => !v))
  return (
    <div className={`expandable-card${open ? ' expandable-card--open' : ''} ${className}`.trim()}>
      <button type="button" className="expandable-card__header" onClick={toggle} aria-expanded={open}>
        <div className="expandable-card__content">{header}</div>
        <ChevronDown size={18} className="expandable-card__chevron" />
      </button>
      {open && <div className="expandable-card__panel">{children}</div>}
    </div>
  )
}
