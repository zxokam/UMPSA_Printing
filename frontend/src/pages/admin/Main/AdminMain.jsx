import { useEffect, useState } from 'react'
import { supabase } from '../../../services/supabase.js'
import { fetchAdminStats } from '../../../services/orderService.js'
import { fetchPendingSubmissions, reviewSubmission } from '../../../services/staffService.js'
import PageHeader from '../../../components/PageHeader/PageHeader.jsx'
import StatusIndicator from '../../../components/StatusIndicator/StatusIndicator.jsx'
import EmptyState from '../../../components/EmptyState/EmptyState.jsx'
import Button from '../../../components/Button/Button.jsx'
import { GraduationCap, UserCog, Store, Clock, MapPin, CheckCircle2, FileText } from 'lucide-react'
import './AdminMain.css'

// Admin Main: small summary cards + pending staff applications. No graphs.
export default function AdminMain() {
  const [stats, setStats] = useState(null)
  const [pendingStations, setPendingStations] = useState([])
  const [pendingRegistrations, setPendingRegistrations] = useState([])
  const [error, setError] = useState('')

  function refresh() {
    fetchAdminStats()
      .then(async (base) => {
        // Role counts for the summary cards.
        const { data: profiles, error } = await supabase.from('profiles').select('role')
        if (error) throw error
        const byRole = { student: 0, staff: 0, admin: 0 }
        for (const p of profiles ?? []) byRole[p.role] = (byRole[p.role] ?? 0) + 1
        setStats({ ...base, students: byRole.student, staff: byRole.staff })
      })
      .catch((e) => setError(e.message))
    fetchPendingSubmissions().then(setPendingStations).catch(() => {})
    supabase
      .from('registration_requests')
      .select('*')
      .eq('status', 'pending')
      .then(({ data }) => setPendingRegistrations(data ?? []))
  }

  useEffect(refresh, [])

  async function reviewRegistration(id, status) {
    const { error } = await supabase.from('registration_requests').update({ status }).eq('id', id)
    if (error) setError(error.message)
    else refresh()
  }

  const cards = stats
    ? [
        { icon: GraduationCap, label: 'Students', value: stats.students },
        { icon: UserCog, label: 'Faculty staff', value: stats.staff },
        { icon: Store, label: 'Personal staff', value: stats.stations },
        { icon: Clock, label: 'Pending applications', value: pendingStations.length + pendingRegistrations.length },
        { icon: MapPin, label: 'Locations', value: stats.locations },
        { icon: CheckCircle2, label: 'Available services', value: stats.stations },
        { icon: FileText, label: 'Faculty orders', value: '—' },
      ]
    : []

  return (
    <div className="page">
      <PageHeader title="Overview" subtitle="System summary and pending approvals" />
      {error && <p className="error-note" role="alert">{error}</p>}

      <div className="admin-main__cards">
        {cards.map((c) => (
          <div key={c.label} className="admin-main__stat card">
            <c.icon size={18} className="admin-main__stat-icon" />
            <span className="admin-main__stat-value">{c.value}</span>
            <span className="admin-main__stat-label">{c.label}</span>
          </div>
        ))}
      </div>

      <h2>Pending staff applications</h2>

      {pendingRegistrations.map((r) => (
        <div key={r.id} className="admin-main__pending card">
          <div className="row row--between">
            <strong>{r.full_name || r.username}</strong>
            <StatusIndicator status="pending" />
          </div>
          <p className="empty-note">Registration request · @{r.username}</p>
          <div className="row">
            <Button className="button--sm" variant="primary" onClick={() => reviewRegistration(r.id, 'approved')}>Approve</Button>
            <Button className="button--sm" variant="danger" onClick={() => reviewRegistration(r.id, 'rejected')}>Reject</Button>
          </div>
        </div>
      ))}

      {pendingStations.map((s) => (
        <div key={s.id} className="admin-main__pending card">
          <div className="row row--between">
            <strong>{s.name}</strong>
            <StatusIndicator status="pending" />
          </div>
          <p className="empty-note">
            Pickup submission · {s.profiles?.full_name || s.profiles?.username} · {s.locations?.name}
          </p>
          {s.approved_collection_point && <p className="empty-note">{s.approved_collection_point}</p>}
          <div className="row">
            <Button className="button--sm" variant="primary" onClick={() => reviewSubmission(s.id, 'approved').then(refresh)}>Approve</Button>
            <Button className="button--sm" variant="danger" onClick={() => reviewSubmission(s.id, 'rejected').then(refresh)}>Reject</Button>
          </div>
        </div>
      ))}

      {stats && pendingRegistrations.length === 0 && pendingStations.length === 0 && (
        <EmptyState title="No pending applications." />
      )}
    </div>
  )
}
