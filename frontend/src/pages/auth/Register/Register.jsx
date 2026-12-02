import { useState } from 'react'
import { supabase } from '../../../services/supabase.js'
import { usernameToEmail } from '../Login/loginEmail.js'
import Button from '../../../components/Button/Button.jsx'
import Input from '../../../components/Input/Input.jsx'
import './Register.css'

// Direct student registration. Creates a real auth account immediately —
// no admin approval needed for students. The role defaults to 'student'
// server-side via the handle_new_user trigger (migration 004); the client
// cannot choose a role. Username maps to username@umpsa-printing.local so
// the existing username-based login keeps working.
export default function Register({ onDone }) {
  const [form, setForm] = useState({
    full_name: '',
    username: '',
    email: '',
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
    if (!form.email.trim()) next.email = 'Email is required.'
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address.'
    }
    if (!form.password) next.password = 'Password is required.'
    else if (form.password.length < 6) {
      next.password = 'Password must be at least 6 characters.'
    }
    if (form.password !== form.confirm_password) {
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
    const { data, error } = await supabase.auth.signUp({
      email: usernameToEmail(form.username),
      password: form.password,
      options: {
        email: form.email,
        data: {
          username: form.username.toLowerCase(),
          full_name: form.full_name,
          recovery_email: form.email,
        },
      },
    })
    setBusy(false)
    if (error) {
      setError(
        error.message === 'User already registered'
          ? 'That username is already taken.'
          : error.message
      )
      return
    }
    if (data?.session) {
      setMessage('Account created! You are signed in and ready to print.')
    } else {
      setMessage('Account created! Check your email to verify your address, then log in.')
    }
  }

  return (
    <div className="login-wrap">
      <form onSubmit={handleSubmit} className="login-card" noValidate>
        <h1>Register</h1>
        <p className="empty-note">
          Create your student account — you can start printing right away.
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
          label="Email"
          type="email"
          value={form.email}
          onChange={(e) => set('email', e.target.value)}
          error={errors.email}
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
          required
        />
        <Input
          label="Confirm password"
          type="password"
          value={form.confirm_password}
          onChange={(e) => set('confirm_password', e.target.value)}
          error={errors.confirm_password}
          autoComplete="new-password"
          required
        />

        <Button variant="primary" type="submit" className="button--full" disabled={busy}>
          {busy ? 'Creating account…' : 'Register'}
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
