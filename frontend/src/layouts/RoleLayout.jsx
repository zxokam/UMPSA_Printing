import { useState } from 'react'
import BottomNavigation from '../components/BottomNavigation/BottomNavigation.jsx'

// Shared shell: renders the active tab's page and the role's bottom navigation.
export default function RoleLayout({ items }) {
  const [tab, setTab] = useState(items[0].key)
  const current = items.find((n) => n.key === tab) ?? items[0]
  return (
    <div className="app">
      <main className="app__content">{current.render()}</main>
      <BottomNavigation items={items} active={current.key} onSelect={setTab} />
    </div>
  )
}
