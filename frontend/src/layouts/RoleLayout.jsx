import { Component } from 'react'
import { useState } from 'react'
import BottomNavigation from '../components/BottomNavigation/BottomNavigation.jsx'
import Button from '../components/Button/Button.jsx'
import './RoleLayout.css'

// Catches render crashes inside a tab so one broken page shows a readable
// error instead of unmounting the whole app into a white screen.
class TabErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="tab-error">
          <p className="tab-error__title">This page failed to load.</p>
          <p className="error-note">{String(this.state.error?.message ?? this.state.error)}</p>
          <Button onClick={() => this.setState({ error: null })}>Try again</button>
        </div>
      )
    }
    return this.props.children
  }
}

// Shared shell: renders the active tab's page and the role's bottom navigation.
export default function RoleLayout({ items }) {
  const [tab, setTab] = useState(items[0].key)
  const current = items.find((n) => n.key === tab) ?? items[0]
  return (
    <div className="app">
      <main className="app__content">
        <TabErrorBoundary key={current.key}>{current.render()}</TabErrorBoundary>
      </main>
      <BottomNavigation items={items} active={current.key} onSelect={setTab} />
    </div>
  )
}
