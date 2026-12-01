import { useEffect, useState } from 'react'
import { fetchAdminStats } from '../../../services/orderService.js'
import './AdminMain.css'

// Admin Main: system overview, statistics, pending staff applications count.
export default function AdminMain() {
  const [stats, setStats] = useState({ locations: 0, stations: 0, pending: 0 })

  useEffect(() => {
    fetchAdminStats().then(setStats)
  }, [])

  return (
    <div className="page">
      <h1>Admin overview</h1>
      <dl className="pickup-details">
        <div><dt>Locations</dt><dd>{stats.locations}</dd></div>
        <div><dt>Printing stations</dt><dd>{stats.stations}</dd></div>
        <div><dt>Pending pickup submissions</dt><dd>{stats.pending}</dd></div>
      </dl>
    </div>
  )
}
