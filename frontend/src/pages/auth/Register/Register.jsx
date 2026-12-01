import { useState } from 'react'
import { supabase } from '../../../services/supabase.js'
import Button from '../../../components/Button/Button.jsx'
import Input from '../../../components/Input/Input.jsx'
import './Register.css'

// Registration request: creates a pending registration_requests row that an
// administrator approves. The admin then creates the auth account and sets
// the password — no password is collected here (there is no auth user yet).
export default function Register({ onDone }) {
  const [form, setForm] = useState({
    full_name: '',
    username: '',
    whatsapp_number: '',
    recovery_email: '',
    password: '',
    confirm_password: '',
  })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function set(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function validate() {
    const next = {}
    if (!form.full_name.trim()) next.full_name = 'Full name is required.'
    if (!form.username.trim()) next.username = 'Username is required.'
    else if (!/^[a-zA-Z0-9._-]+$/.test(form.username.trim())) {
      next.username = 'Use letters, numbers, dots, dashes or underscores only.'
    }
    if (!form.recovery_email.trim()) next.recovery_email = 'Recovery email is required.'
    else if (!/^\S+@\S+\.\S+$/.test(form.recovery_email.trim())) {
      next.recovery_email = 'Enter a valid email address.'
    }
    if (form.password && form.password !== form.confirm_password) {
      next.confirm_password = 'Passwords do not match.'
    }
    return next
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    setError('')
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setBusy(true)
    const { error } = await supabase.from('registration_requests').insert({
      username: form.username.toLowerCase(),
      full_name: form.full_name,
      whatsapp_number: form.whatsapp_number,
      recovery_email: form.recovery_email,
    })
    setBusy(false)
    if (error) setError(error.message)
    else
      setMessage(
        'Request sent. An administrator will approve your account and set your password.'
      )
  }

  return (
    <div className="login-wrap">
      <form onSubmit={handleSubmit} className="login-card" noValidate>
        <h1>Register</h1>
        <p className="empty-note">
          Submit a request — an administrator approves accounts before they can sign in.
        </p>

        <Input
          label="Full name"
          value={form.full_name}
          onChange={(e) => set('full_name', e.target.value)}
          error={errors.full_name}
          required
        />
        <Input
          label="Username"
          value={form.username}
          onChange={(e) => set('username', e.target.value)}
          error={errors.username}
          autoComplete="username"
          required
        />
        <Input
          label="WhatsApp phone number"
          type="tel"
          value={form.whatsapp_number}
          onChange={(e) => set('whatsapp_number', e.target.value)}
          placeholder="e.g. 60123456789"
        />
        <Input
          label="Recovery email"
          type="email"
          value={form.recovery_email}
          onChange={(e) => set('recovery_email', e.target.value)}
          error={errors.recovery_email}
          autoComplete="email"
          required
        />
        <Input
          label="Password"
          type="password"
          value={form.password}
          onChange={(e) => set('password', e.target.value)}
          error={errors.password}
          autoComplete="new-password"
        />
        <Input
          label="Confirm password"
          type="password"
          value={form.confirm_password}
          onChange={(e) => set('confirm_password', e.target.value)}
          error={errors.confirm_password}
          autoComplete="new-password"
        />

        <Button variant="primary" type="submit" className="button--full" disabled={busy}>
          {busy ? 'Sending…' : 'Register'}
        </Button>

        {message && <p className="success-note" role="status">{message}</p>}
        {error && <p className="error-note" role="alert">{error}</p>}

        <p className="login-card__footer">
          Already have an account?{' '}
          <button type="button" className="login-card__link" onClick={onDone}>
            Login
          </button>
        </p>
      </form>
    </div>
  )
}
