import { useState } from 'react'
import { supabase } from '../../../services/supabase.js'
import { resolveLoginEmail } from '../../../services/loginResolver.js'
import Button from '../../../components/Button/Button.jsx'
import Input from '../../../components/Input/Input.jsx'
import './ForgotPassword.css'

// Password recovery: resolves a username (or email) to the REAL registered
// email via the secure RPC, then sends the Supabase reset email there.
export default function ForgotPassword({ onDone }) {
  const [identifier, setIdentifier] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setBusy(true)
    const email = await resolveLoginEmail(identifier)
    if (!email) {
      setBusy(false)
      setError('No account found for that username or email.')
      return
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email)
    setBusy(false)
    if (error) setError('Could not send a reset email. Please try again.')
    else setMessage(`Reset email sent to ${email.replace(/^(.{3}).*(@.*)$/, '$1***$2')}. Check your inbox.`)
  }

  return (
    <div className="login-wrap">
      <form onSubmit={handleSubmit} className="login-card">
        <h1>Forgot password</h1>
        <Input
          label="Username or email"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          autoComplete="username"
          required
        />
        <Button variant="primary" type="submit" className="button--full" disabled={busy}>
          {busy ? 'Sending…' : 'Send reset email'}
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
