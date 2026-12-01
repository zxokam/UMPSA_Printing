import { useEffect, useState } from 'react'
import {
  fetchAllProfiles,
  createUserProfile,
  setUserRole,
} from '../../../services/userService.js'
import { fetchPendingSubmissions, reviewSubmission } from '../../../services/staffService.js'
import Button from '../../../components/Button/Button.jsx'
import EmptyState from '../../../components/EmptyState/EmptyState.jsx'
import './AdminUsers.css'

// Admin Users: manage students and staff, review personal-provider pickup
// submissions, set roles, deactivate/reactivate accounts.
export default function AdminUsers() {
  const [profiles, setProfiles] = useState([])
  const [submissions, setSubmissions] = useState([])
  const [newUser, setNewUser] = useState({ username: '', role: 'student', full_name: '' })
  const [error, setError] = useState('')

  function refresh() {
    fetchAllProfiles().then(({ data, error }) => {
      if (error) setError(error.message)
      else setProfiles(data ?? [])
    })
    fetchPendingSubmissions().then(setSubmissions)
  }

  useEffect(refresh, [])

  async function handleCreate(e) {
    e.preventDefault()
    setError('')
    const { error } = await createUserProfile(newUser)
    if (error) setError(error.message)
    else setNewUser({ username: '', role: 'student', full_name: '' })
    refresh()
  }

  async function toggleActive(p) {
    const { error } = await import('../../../services/userService.js')
      .then((m) => m.updateProfile(p.id, { is_active: !p.is_active }))
    if (error) setError(error.message)
    else refresh()
  }

  return (
    <div className="page">
      <h1>Users</h1>
      {error && <p className="error-note">{error}</p>}

      <section>
        <h2>Pending pickup submissions</h2>
        {submissions.length === 0 && <EmptyState title="No pending submissions." />}
        {submissions.map((s) => (
          <div key={s.id} className="provider-card">
            <strong>{s.name}</strong>
            <p>{s.profiles?.full_name || s.profiles?.username} — {s.locations?.name}</p>
            <p>{s.approved_collection_point}</p>
            <p>{s.pickup_instructions}</p>
            <div className="row">
              <Button variant="primary" onClick={() => reviewSubmission(s.id, 'approved').then(refresh)}>Approve</Button>
              <Button variant="danger" onClick={() => reviewSubmission(s.id, 'rejected').then(refresh)}>Reject</Button>
            </div>
          </div>
        ))}
      </section>

      <section>
        <h2>Create user</h2>
        <form onSubmit={handleCreate} className="stack">
          <label>Username <input value={newUser.username} onChange={(e) => setNewUser({ ...newUser, username: e.target.value })} required /></label>
          <label>Full name <input value={newUser.full_name} onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })} /></label>
          <label>
            Role
            <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
              <option value="student">Student</option>
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          <Button variant="primary" type="submit">Create user</Button>
        </form>
        <p className="empty-note">
          Set the account password in Supabase Auth (email: <code>username@umpsa-printing.local</code>).
        </p>
      </section>

      <section>
        <h2>All users</h2>
        {profiles.map((p) => (
          <div key={p.id} className="provider-card admin-users__row">
            <strong>{p.username}</strong>
            <select value={p.role} onChange={(e) => setUserRole(p.id, e.target.value).then(refresh)}>
              <option value="student">Student</option>
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
            </select>
            <Button variant="danger" onClick={() => toggleActive(p)}>
              {p.is_active === false ? 'Reactivate' : 'Deactivate'}
            </Button>
          </div>
        ))}
      </section>
    </div>
  )
}
