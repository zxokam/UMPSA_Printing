import { useState } from 'react'
import { login } from '../../../services/authService.js'
import Button from '../../../components/Button/Button.jsx'
import Input from '../../../components/Input/Input.jsx'
import { assets } from '../../../assets/assets.js'
import './Login.css'

// Sign in with username OR registered email + password. Resolution happens
// server-side (resolve_login_email RPC); no local email construction.
export default function Login({ onRegister, onForgotPassword }) {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    const { error } = await login({ identifier, password })
    setBusy(false)
    if (error) setError('Invalid username or password.')
  }

  return (
    <div className="login-wrap">
      <form onSubmit={handleSubmit} className="login-card">
        <div className="login-card__brand">
          <img src={assets.umpsaLogo} alt="UMPSA Printing logo" className="login-card__logo-img" />
        </div>

        <Input
          label="Username or email"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          autoComplete="username"
          required
        />
        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />

        <div className="login-card__options">
          <label className="login-card__remember">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            Remember me
          </label>
          <button type="button" className="login-card__link" onClick={onForgotPassword}>
            Forgot password?
          </button>
        </div>

        <Button variant="primary" type="submit" className="button--full" disabled={busy}>
          {busy ? 'Signing in…' : 'Login'}
        </Button>

        {error && <p className="error-note" role="alert">{error}</p>}

        <p className="login-card__footer">
          New here?{' '}
          <button type="button" className="login-card__link" onClick={onRegister}>
            Create an account
          </button>
        </p>
      </form>
    </div>
  )
}
