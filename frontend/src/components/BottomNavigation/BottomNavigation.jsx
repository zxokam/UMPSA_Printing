import './BottomNavigation.css'

// Bottom tab bar; items and active tab come from the role layout.
// items: { key, label, icon?, prominent? } — `prominent` centres and enlarges
// the tab (student "New Print").
export default function BottomNavigation({ items, active, onSelect }) {
  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {items.map((it) => {
        const Icon = it.icon
        return (
          <button
            key={it.key}
            className={[
              'bottom-nav__item',
              active === it.key ? 'bottom-nav__item--active' : '',
              it.prominent ? 'bottom-nav__item--prominent' : '',
            ].join(' ').trim()}
            onClick={() => onSelect(it.key)}
            aria-current={active === it.key ? 'page' : undefined}
          >
            {Icon && <Icon size={20} strokeWidth={active === it.key ? 2.4 : 2} />}
            <span>{it.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
