import { useState } from 'react'
import { login } from '../../../services/authService.js'
import Button from '../../../components/Button/Button.jsx'
import './Login.css'

// Username-and-password sign in (username maps to username@umpsa-printing.local).
export default function Login({ onRegister, onForgotPassword }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const { error } = await login({ username, password })
    if (error) setError('Invalid username or password.')
  }

  return (
    <div className="login-wrap">
      <form onSubmit={handleSubmit} className="stack login-card">
        <h1>UMPSA Printing</h1>
        <label>
          Username
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </label>
        <Button variant="primary" type="submit">Sign in</Button>
        <button type="button" className="login-card__link" onClick={onForgotPassword}>Forgot password?</button>
        <button type="button" className="login-card__link" onClick={onRegister}>Create an account</button>
        {error && <p className="error-note">{error}</p>}
      </form>
    </div>
  )
}
