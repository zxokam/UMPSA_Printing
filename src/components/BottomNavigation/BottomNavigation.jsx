import './BottomNavigation.css'

// Bottom tab bar; items and active tab come from the role layout.
export default function BottomNavigation({ items, active, onSelect }) {
  return (
    <nav className="bottom-nav">
      {items.map((it) => (
        <button
          key={it.key}
          className={`bottom-nav__item${active === it.key ? ' bottom-nav__item--active' : ''}`}
          onClick={() => onSelect(it.key)}
        >
          {it.label}
        </button>
      ))}
    </nav>
  )
}
