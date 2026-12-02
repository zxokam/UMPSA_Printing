import { useState } from 'react'
import { supabase } from '../../../services/supabase.js'
import Button from '../../../components/Button/Button.jsx'
import Input from '../../../components/Input/Input.jsx'
import './ResetPassword.css'

// Functional password reset page. Supabase's recovery email links back to
// this app with a recovery session; the user then sets a new password here.
// Configure Site URL / redirect URLs in Supabase Auth to point at this page
// (e.g. https://<your-app>/#password-reset).
export default function ResetPassword({ onDone }) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    if (!password) return setError('Enter a new password.')
    if (password.length < 6) return setError('Password must be at least 6 characters.')
    if (password !== confirm) return setError('Passwords do not match.')

    setBusy(true)
    const { error } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (error) setError(error.message)
    else {
      setMessage('Password updated! You can now log in with your new password.')
      setTimeout(onDone, 1500)
    }
  }

  return (
    <div className="login-wrap">
      <form onSubmit={handleSubmit} className="login-card">
        <h1>Set a new password</h1>
        <Input
          label="New password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          required
        />
        <Input
          label="Confirm new password"
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          autoComplete="new-password"
          required
        />
        <Button variant="primary" type="submit" className="button--full" disabled={busy}>
          {busy ? 'Updating…' : 'Update password'}
        </Button>
        {message && <p className="success-note" role="status">{message}</p>}
        {error && <p className="error-note" role="alert">{error}</p>}
        <button type="button" className="login-card__link" onClick={onDone}>
          Back to sign in
        </button>
      </form>
    </div>
  )
}
