import { Loader2 } from 'lucide-react'
import './LoadingState.css'

export default function LoadingState({ label = 'Loading…' }) {
  return (
    <div className="loading-state" role="status">
      <Loader2 size={22} className="loading-state__spinner" />
      <span>{label}</span>
    </div>
  )
}
