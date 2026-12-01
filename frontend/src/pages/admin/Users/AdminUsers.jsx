import { useEffect, useMemo, useState } from 'react'
import {
  fetchAllProfiles,
  updateProfile,
  setUserRole,
} from '../../../services/userService.js'
import PageHeader from '../../../components/PageHeader/PageHeader.jsx'
import ExpandableCard from '../../../components/ExpandableCard/ExpandableCard.jsx'
import StatusIndicator from '../../../components/StatusIndicator/StatusIndicator.jsx'
import Button from '../../../components/Button/Button.jsx'
import ConfirmationDialog from '../../../components/ConfirmationDialog/ConfirmationDialog.jsx'
import Modal from '../../../components/Modal/Modal.jsx'
import Input from '../../../components/Input/Input.jsx'
import './AdminUsers.css'

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'student', label: 'Students' },
  { key: 'staff', label: 'Staff' },
  { key: 'pending', label: 'Pending' },
  { key: 'active', label: 'Active' },
  { key: 'inactive', label: 'Inactive' },
]

// Admin Users: expandable user cards with role/status filters and guarded
// destructive actions. Roles: student | staff | admin; faculty vs personal
// staff is decided by each staff member's printing station type.
export default function AdminUsers() {
  const [profiles, setProfiles] = useState(null)
  const [filter, setFilter] = useState('all')
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null) // user being edited (modal)
  const [confirmAction, setConfirmAction] = useState(null) // { title, message, run, danger }

  function refresh() {
    fetchAllProfiles().then(({ data, error }) => {
      if (error) setError(error.message)
      else setProfiles(data ?? [])
    })
  }

  useEffect(refresh, [])

  const filtered = useMemo(() => {
    if (!profiles) return []
    switch (filter) {
      case 'student':
        return profiles.filter((p) => p.role === 'student')
      case 'staff':
        return profiles.filter((p) => p.role === 'staff')
      case 'pending':
        return profiles.filter((p) => p.is_active === false)
      case 'active':
        return profiles.filter((p) => p.is_active !== false)
      case 'inactive':
        return profiles.filter((p) => p.is_active === false)
      default:
        return profiles
    }
  }, [profiles, filter])

  function changeRole(user, role) {
    setConfirmAction({
      title: 'Change role',
      message: `Set @${user.username}'s role to ${role}? This changes what they can access.`,
      danger: false,
      run: async () => {
        const { error } = await setUserRole(user.id, role)
        if (error) setError(error.message)
        else refresh()
      },
    })
  }

  function toggleActive(user) {
    const deactivating = user.is_active !== false
    setConfirmAction({
      title: deactivating ? 'Deactivate account' : 'Reactivate account',
      message: deactivating
        ? `Deactivate @${user.username}? They will no longer be able to sign in.`
        : `Reactivate @${user.username}?`,
      danger: deactivating,
      run: async () => {
        const { error } = await updateProfile(user.id, { is_active: !deactivating })
        if (error) setError(error.message)
        else refresh()
      },
    })
  }

  async function handleEditSave(e) {
    e.preventDefault()
    const { error } = await updateProfile(editing.id, {
      full_name: editing.full_name ?? '',
    })
    if (error) setError(error.message)
    else {
      setEditing(null)
      refresh()
    }
  }

  return (
    <div className="page">
      <PageHeader title="Users" subtitle="Roles, approvals and account status" />
      {error && <p className="error-note" role="alert">{error}</p>}

      <div className="filter-row" aria-label="Filter users">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            className={`filter-chip${filter === f.key ? ' filter-chip--active' : ''}`}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {!profiles && <p className="empty-note">Loading users…</p>}
      {profiles?.length === 0 && <p className="empty-note">No users yet.</p>}
      {profiles?.length > 0 && filtered.length === 0 && <p className="empty-note">No users in this filter.</p>}

      <div className="admin-users__list">
        {filtered.map((user) => (
          <ExpandableCard
            key={user.id}
            header={
              <div className="admin-users__head">
                <div className="admin-users__avatar" aria-hidden="true">
                  {(user.full_name ?? user.username ?? '?').slice(0, 1).toUpperCase()}
                </div>
                <div className="admin-users__info">
                  <strong>{user.full_name || user.username}</strong>
                  <span className="empty-note">@{user.username}</span>
                </div>
                <StatusIndicator status={user.is_active === false ? 'inactive' : 'active'} />
              </div>
            }
          >
            <div className="admin-users__body">
              <p className="empty-note">Role: {user.role}</p>
              <div className="row">
                <Button className="button--sm" onClick={() => setEditing({ ...user })}>Edit user</Button>
                <label className="admin-users__role">
                  Role
                  <select value={user.role} onChange={(e) => changeRole(user, e.target.value)}>
                    <option value="student">Student</option>
                    <option value="staff">Staff</option>
                    <option value="admin">Admin</option>
                  </select>
                </label>
                <Button className="button--sm" variant="danger" onClick={() => toggleActive(user)}>
                  {user.is_active === false ? 'Reactivate' : 'Deactivate'}
                </Button>
              </div>
              <p className="empty-note">
                Auth account (password) is managed in Supabase Auth:
                {' '}<code>{user.username}@umpsa-printing.local</code>
              </p>
            </div>
          </ExpandableCard>
        ))}
      </div>

      {editing && (
        <Modal title="Edit user" onClose={() => setEditing(null)}>
          <form onSubmit={handleEditSave} className="stack">
            <Input
              label="Full name"
              value={editing.full_name ?? ''}
              onChange={(e) => setEditing((prev) => ({ ...prev, full_name: e.target.value }))}
            />
            <Input label="Username" value={editing.username} disabled />
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <Button type="button" onClick={() => setEditing(null)}>Cancel</Button>
              <Button variant="primary" type="submit">Save</Button>
            </div>
          </form>
        </Modal>
      )}

      <ConfirmationDialog
        open={confirmAction !== null}
        title={confirmAction?.title}
        message={confirmAction?.message}
        danger={confirmAction?.danger}
        confirmLabel={confirmAction?.title}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          confirmAction?.run()
          setConfirmAction(null)
        }}
      />
    </div>
  )
}
