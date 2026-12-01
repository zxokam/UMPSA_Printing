import { useState } from 'react'
import { supabase } from '../../../services/supabase.js'
import { usernameToEmail } from '../Login/loginEmail.js'
import Button from '../../../components/Button/Button.jsx'
import './ForgotPassword.css'

// Password recovery: sends a Supabase reset email to the mapped address.
export default function ForgotPassword({ onDone }) {
  const [username, setUsername] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    const { error } = await supabase.auth.resetPasswordForEmail(usernameToEmail(username))
    if (error) setError('Could not send a reset email for that username.')
    else setMessage('Reset email sent. Check your email inbox.')
  }

  return (
    <div className="login-wrap">
      <form onSubmit={handleSubmit} className="stack login-card">
        <h1>Forgot password</h1>
        <label>Username <input value={username} onChange={(e) => setUsername(e.target.value)} required /></label>
        <Button variant="primary" type="submit">Send reset email</Button>
        <button type="button" className="login-card__link" onClick={onDone}>Back to sign in</button>
        {message && <p className="success-note">{message}</p>}
        {error && <p className="error-note">{error}</p>}
      </form>
    </div>
  )
}
