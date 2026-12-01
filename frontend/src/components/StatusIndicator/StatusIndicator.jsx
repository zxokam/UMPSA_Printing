import './StatusIndicator.css'

// Maps a workflow status to a coloured badge.
// Printing statuses: submitted → printing → ready → collected.
const STATUS_STYLE = {
  submitted: 'warning',
  printing: 'primary',
  ready: 'success',
  collected: 'neutral',
  approved: 'success',
  pending: 'warning',
  rejected: 'danger',
  active: 'success',
  inactive: 'neutral',
  online: 'success',
  offline: 'neutral',
}

const STATUS_LABEL = {
  submitted: 'Submitted',
  printing: 'Printing',
  ready: 'Ready',
  collected: 'Collected',
  approved: 'Approved',
  pending: 'Pending',
  rejected: 'Rejected',
  active: 'Active',
  inactive: 'Inactive',
  online: 'Online',
  offline: 'Offline',
}

export default function StatusIndicator({ status }) {
  if (!status) return null
  const key = String(status).toLowerCase()
  const style = STATUS_STYLE[key] ?? 'neutral'
  return <span className={`badge badge--${style}`}>{STATUS_LABEL[key] ?? status}</span>
}
