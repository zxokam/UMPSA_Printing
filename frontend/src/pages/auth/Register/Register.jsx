import { useState } from 'react'
import { supabase } from '../../../services/supabase.js'
import Button from '../../../components/Button/Button.jsx'
import './Register.css'

// Registration request: creates a pending profile the administrator must
// approve (role assignment and auth password are set by the admin).
export default function Register({ onDone }) {
  const [form, setForm] = useState({ username: '', full_name: '', whatsapp_number: '' })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  function set(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    const { error } = await supabase.from('registration_requests').insert({
      username: form.username.toLowerCase(),
      full_name: form.full_name,
      whatsapp_number: form.whatsapp_number,
    })
    if (error) setError(error.message)
    else setMessage('Request sent. An administrator will approve your account.')
  }

  return (
    <div className="login-wrap">
      <form onSubmit={handleSubmit} className="stack login-card">
        <h1>Register</h1>
        <label>Username <input value={form.username} onChange={(e) => set('username', e.target.value)} required /></label>
        <label>Full name <input value={form.full_name} onChange={(e) => set('full_name', e.target.value)} /></label>
        <label>WhatsApp number <input value={form.whatsapp_number} onChange={(e) => set('whatsapp_number', e.target.value)} placeholder="e.g. 60123456789" /></label>
        <Button variant="primary" type="submit">Submit request</Button>
        <button type="button" className="login-card__link" onClick={onDone}>Back to sign in</button>
        {message && <p className="success-note">{message}</p>}
        {error && <p className="error-note">{error}</p>}
      </form>
    </div>
  )
}
