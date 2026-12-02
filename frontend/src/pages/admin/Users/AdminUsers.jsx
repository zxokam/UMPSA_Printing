import { useEffect, useMemo, useState } from 'react'
import {
  fetchAllProfiles,
  updateProfile,
  setUserRole,
} from '../../../services/userService.js'
import {
  fetchStaffApplications,
  approveApplication,
  rejectApplication,
  revokeStaff,
  fetchPendingSubmissions,
  reviewSubmission,
} from '../../../services/staffService.js'
import { fetchAllLocations } from '../../../services/locationService.js'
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
  const [applications, setApplications] = useState([])
  const [locations, setLocations] = useState([])
  const [filter, setFilter] = useState('all')
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null) // user being edited (modal)
  const [confirmAction, setConfirmAction] = useState(null) // { title, message, run, danger }
  const [approving, setApproving] = useState(null) // staff application being approved
  const [rejecting, setRejecting] = useState(null) // staff application being rejected
  const [rejectReason, setRejectReason] = useState('')

  function refresh() {
    fetchAllProfiles().then(({ data, error }) => {
      if (error) setError(error.message)
      else setProfiles(data ?? [])
    })
    fetchStaffApplications().then(({ data }) => setApplications(data))
    fetchAllLocations().then((data) => setLocations(data)).catch(() => {})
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
      <PageHeader title="Users" subtitle="Roles, staff applications, approvals and account status" />
      {error && <p className="error-note" role="alert">{error}</p>}

      {/* Pending staff applications (from Student Profile → Apply Now) */}
      {applications.some((a) => a.status === 'pending') && (
        <section className="admin-users__applications">
          <h2>Pending staff applications</h2>
          {applications.filter((a) => a.status === 'pending').map((a) => (
            <ExpandableCard
              key={a.id}
              className="admin-users__application"
              header={
                <div className="admin-users__head">
                  <div className="admin-users__info">
                    <strong>{a.profiles?.full_name || a.profiles?.username}</strong>
                    <span className="empty-note">
                      @{a.profiles?.username} · {a.staff_type === 'faculty' ? 'Faculty Staff' : 'Personal Staff'}
                    </span>
                  </div>
                  <StatusIndicator status={a.status} />
                </div>
              }
            >
              <div className="admin-users__body">
                <dl className="admin-users__detail">
                  <div><dt>WhatsApp</dt><dd>{a.whatsapp_number}</dd></div>
                  {a.staff_type === 'faculty' && (
                    <>
                      <div><dt>Assigned faculty</dt><dd>{a.assigned_faculty ?? '—'}</dd></div>
                      <div><dt>Preferred station</dt><dd>{a.preferred_station ?? '—'}</dd></div>
                    </>
                  )}
                  {a.staff_type === 'personal' && (
                    <div><dt>Service name</dt><dd>{a.service_name ?? '—'}</dd></div>
                  )}
                  {a.reason && <div><dt>Reason</dt><dd>{a.reason}</dd></div>}
                  <div><dt>Applied</dt><dd>{new Date(a.created_at).toLocaleString()}</dd></div>
                </dl>
                <div className="row">
                  <Button className="button--sm" variant="primary" onClick={() => setApproving(a)}>Approve</Button>
                  <Button className="button--sm" variant="danger" onClick={() => { setRejecting(a); setRejectReason('') }}>Reject</Button>
                </div>
              </div>
            </ExpandableCard>
          ))}
        </section>
      )}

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
                {user.role === 'staff' && (
                  <Button
                    className="button--sm"
                    variant="danger"
                    onClick={() =>
                      setConfirmAction({
                        title: 'Revoke staff access',
                        message: `Revoke @${user.username}'s staff access? They return to a normal student account (their student history is kept) and their station is hidden.`,
                        danger: true,
                        run: async () => {
                          const { error } = await revokeStaff(user.id)
                          if (error) setError(error.message)
                          else refresh()
                        },
                      })
                    }
                  >
                    Revoke staff access
                  </Button>
                )}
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

      {/* Approve a staff application: assign station + location (RPC, migration 004) */}
      {approving && (
        <StaffApprovalModal
          application={approving}
          locations={locations}
          onClose={() => setApproving(null)}
          onApproved={() => {
            setApproving(null)
            refresh()
          }}
          onError={setError}
        />
      )}

      {/* Reject with reason */}
      {rejecting && (
        <Modal title="Reject application" onClose={() => setRejecting(null)}>
          <div className="stack">
            <p className="empty-note">
              Rejecting @{rejecting.profiles?.username}'s {rejecting.staff_type} staff application.
              They keep normal student access.
            </p>
            <Input
              label="Rejection reason (shown to the applicant)"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <Button onClick={() => setRejecting(null)}>Cancel</Button>
              <Button
                variant="danger"
                onClick={async () => {
                  const { error } = await rejectApplication(rejecting.id, rejectReason)
                  if (error) setError(error.message)
                  else refresh()
                  setRejecting(null)
                }}
              >
                Reject application
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

// Approval modal: pick the location (for personal staff) and confirm the
// station name. Calls the trusted approve_staff_application RPC — the
// server verifies admin rights, promotes the user and creates the station.
function StaffApprovalModal({ application, locations, onClose, onApproved, onError }) {
  const personal = application.staff_type === 'personal'
  const [locationId, setLocationId] = useState(personal ? application.preferred_location_ids?.[0] ?? '' : '')
  const [stationName, setStationName] = useState(
    application.preferred_station ?? application.service_name ?? ''
  )
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleApprove() {
    setBusy(true)
    const { error } = await approveApplication(application.id, stationName, locationId || null)
    setBusy(false)
    if (error) setError(error.message)
    else onApproved()
  }

  return (
    <Modal title="Approve staff application" onClose={onClose}>
      <div className="stack">
        <p className="empty-note">
          Approving <strong>@{application.profiles?.username}</strong> as{' '}
          {personal ? 'Personal Staff' : 'Faculty Staff'}. This promotes their account, creates
          their printing station and shows them the Staff Mode switch.
        </p>
        {personal && (
          <label className="stack">
            <span className="admin-users__role">Printing location</span>
            <select value={locationId} onChange={(e) => setLocationId(e.target.value)}>
              <option value="">Select a location…</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                  {application.preferred_location_ids?.includes(loc.id) ? ' (preferred)' : ''}
                </option>
              ))}
            </select>
          </label>
        )}
        <Input
          label={personal ? 'Printing service name' : 'Printing station name'}
          value={stationName}
          onChange={(e) => setStationName(e.target.value)}
        />
        {error && <p className="error-note" role="alert">{error}</p>}
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" disabled={busy} onClick={handleApprove}>
            {busy ? 'Approving…' : 'Approve'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
