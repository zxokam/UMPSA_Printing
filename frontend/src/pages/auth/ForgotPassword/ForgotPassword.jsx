import { useState } from 'react'
import { supabase } from '../../../services/supabase.js'
import { usernameToEmail } from '../Login/loginEmail.js'
import Button from '../../../components/Button/Button.jsx'
import Input from '../../../components/Input/Input.jsx'
import './ForgotPassword.css'

// Password recovery: sends a Supabase reset email to the mapped address.
export default function ForgotPassword({ onDone }) {
  const [username, setUsername] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setBusy(true)
    const { error } = await supabase.auth.resetPasswordForEmail(usernameToEmail(username))
    setBusy(false)
    if (error) setError('Could not send a reset email for that username.')
    else setMessage('Reset email sent. Check your email inbox.')
  }

  return (
    <div className="login-wrap">
      <form onSubmit={handleSubmit} className="login-card">
        <h1>Forgot password</h1>
        <Input
          label="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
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
