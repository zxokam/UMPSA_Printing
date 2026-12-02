import { useEffect, useState } from 'react'
import { useAuth } from '../../../hooks/useAuth.js'
import { logout } from '../../../services/authService.js'
import { updateProfile } from '../../../services/userService.js'
import { fetchMyApplications, setAccountMode } from '../../../services/staffService.js'
import PageHeader from '../../../components/PageHeader/PageHeader.jsx'
import ExpandableCard from '../../../components/ExpandableCard/ExpandableCard.jsx'
import Button from '../../../components/Button/Button.jsx'
import Input from '../../../components/Input/Input.jsx'
import StatusIndicator from '../../../components/StatusIndicator/StatusIndicator.jsx'
import StaffApplicationForm from './StaffApplicationForm.jsx'
import { LogOut, KeyRound, Store, Repeat } from 'lucide-react'
import './StudentProfile.css'

const STATUS_KEY = { pending: 'pending', approved: 'approved', rejected: 'rejected' }

// Student profile: info, editable forms, staff application ("Become a
// Printing Staff") with status display, and Account Mode switching for
// approved staff. Students never see a Staff Mode option.
export default function StudentProfile() {
  const { profile, session, refreshProfile } = useAuth()
  const [fullName, setFullName] = useState(profile?.full_name ?? '')
  const [whatsapp, setWhatsapp] = useState(profile?.whatsapp_number ?? '')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [applying, setApplying] = useState(false)
  const [application, setApplication] = useState(null)
  const [modeBusy, setModeBusy] = useState(false)

  useEffect(() => {
    fetchMyApplications().then(({ data }) => {
      // Most recent application drives the status display.
      setApplication(data[0] ?? null)
    })
  }, [session])

  async function handleSave(e) {
    e.preventDefault()
    setMessage('')
    setError('')
    const { error } = await updateProfile(session.user.id, {
      full_name: fullName,
      whatsapp_number: whatsapp,
    })
    if (error) setError(error.message)
    else setMessage('Profile saved.')
  }

  async function handleModeSwitch(mode) {
    setModeBusy(true)
    setMessage('')
    setError('')
    const { error } = await setAccountMode(mode)
    setModeBusy(false)
    if (error) setError(error.message)
    else {
      setMessage(mode === 'staff' ? 'Switched to Staff Mode.' : 'Switched to Student Mode.')
      await refreshProfile()
    }
  }

  const isStaff = profile?.role === 'staff'
  const isStudentView = profile?.active_mode !== 'staff' || !isStaff
  const appStatus = application ? STATUS_KEY[application.status] : null

  return (
    <div className="page">
      <PageHeader title="Profile" />

      <div className="student-profile__header">
        <div className="student-profile__avatar" aria-hidden="true">
          {(profile?.full_name ?? profile?.username ?? '?').slice(0, 1).toUpperCase()}
        </div>
        <div>
          <p className="student-profile__name">{profile?.full_name ?? profile?.username}</p>
          <p className="empty-note">@{profile?.username} · Student</p>
        </div>
      </div>

      {/* Account Mode — only approved staff see the switching section */}
      {isStaff && (
        <div className="student-profile__mode card">
          <p className="row student-profile__mode-title"><Repeat size={16} /> Account Mode</p>
          <p className="empty-note">
            This account has approved staff access. Switch between your student view and staff view.
          </p>
          <div className="row">
            <Button
              variant={!isStudentView ? 'primary' : 'default'}
              className="button--sm"
              disabled={modeBusy || isStudentView}
              onClick={() => handleModeSwitch('student')}
            >
              Student Mode
            </Button>
            <Button
              variant={isStudentView ? 'primary' : 'default'}
              className="button--sm"
              disabled={modeBusy || !isStudentView}
              onClick={() => handleModeSwitch('staff')}
            >
              Staff Mode
            </Button>
          </div>
        </div>
      )}

      <ExpandableCard header={<span className="row"><KeyRound size={16} /> Edit profile</span>}>
        <form onSubmit={handleSave} className="stack">
          <Input label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <Input
            label="WhatsApp number"
            type="tel"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="e.g. 60123456789"
          />
          <Button variant="primary" type="submit">Save</Button>
        </form>
        {message && <p className="success-note">{message}</p>}
        {error && <p className="error-note">{error}</p>}
      </ExpandableCard>

      {/* Become a Printing Staff — application entry + status */}
      <div className="student-profile__staff card">
        <p className="row student-profile__staff-title"><Store size={18} /> Become a Printing Staff</p>
        <p className="empty-note">
          Offer printing services to other students as faculty or personal staff. Your
          application is reviewed by an administrator; you keep normal student access while
          it is pending.
        </p>

        {/* Application status line */}
        {appStatus && (
          <p className="row student-profile__status">
            <span>Application status:</span>
            <StatusIndicator status={appStatus} />
            {application?.rejection_reason && (
              <span className="empty-note">— {application.rejection_reason}</span>
            )}
          </p>
        )}

        {/* Apply button: only when not applied or previously rejected */}
        {(!application || application.status === 'rejected') && (
          <Button variant="primary" className="button--sm" onClick={() => setApplying(true)}>
            Apply Now
          </Button>
        )}
        {application?.status === 'pending' && (
          <p className="empty-note">Your application is awaiting administrator review.</p>
        )}
        {application?.status === 'approved' && (
          <p className="empty-note">You are approved — use Account Mode above to switch views.</p>
        )}
      </div>

      <ExpandableCard header={<span className="row"><KeyRound size={16} /> Change password</span>}>
        <p className="empty-note">
          Passwords are managed by Supabase Auth. Use "Forgot password?" on the login screen,
          or ask an administrator to send you a reset link
          ({profile?.username}@umpsa-printing.local).
        </p>
      </ExpandableCard>

      <Button onClick={logout} className="student-profile__logout">
        <LogOut size={16} /> Logout
      </Button>

      {applying && (
        <StaffApplicationForm
          profile={profile}
          onClose={() => setApplying(false)}
          onSubmitted={() => {
            setApplying(false)
            fetchMyApplications().then(({ data }) => setApplication(data[0] ?? null))
          }}
        />
      )}
    </div>
  )
}
