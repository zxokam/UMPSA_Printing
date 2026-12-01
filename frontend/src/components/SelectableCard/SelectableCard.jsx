import { CheckCircle2 } from 'lucide-react'
import './SelectableCard.css'

// A selectable option card (printing method, paper size, colour, sides…).
export default function SelectableCard({ icon: Icon, title, description, selected, onSelect, disabled }) {
  return (
    <button
      type="button"
      className={`selectable-card${selected ? ' selectable-card--selected' : ''}`}
      aria-pressed={selected}
      disabled={disabled}
      onClick={onSelect}
    >
      {Icon && <Icon size={20} className="selectable-card__icon" />}
      <span className="selectable-card__body">
        <span className="selectable-card__title">{title}</span>
        {description && <span className="selectable-card__desc">{description}</span>}
      </span>
      {selected && <CheckCircle2 size={18} className="selectable-card__check" />}
    </button>
  )
}
