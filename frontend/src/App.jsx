import { useEffect, useState } from 'react'
import { AuthProvider } from './contexts/AuthContext.jsx'
import AppRoutes from './routes/AppRoutes.jsx'
import Login from './pages/auth/Login/Login.jsx'
import Register from './pages/auth/Register/Register.jsx'
import ForgotPassword from './pages/auth/ForgotPassword/ForgotPassword.jsx'
import ResetPassword from './pages/auth/ResetPassword/ResetPassword.jsx'
import './styles/global.css'

// App.jsx manages structure only: providers, routing, auth-entry screens.
// main.jsx only mounts the application.

// Supabase recovery links arrive with #access_token=...&type=recovery in the
// URL hash — show the Set New Password screen when detected.
function isRecoveryLink() {
  return window.location.hash.includes('type=recovery')
}

export default function App() {
  const [authScreen, setAuthScreen] = useState(null) // null | 'register' | 'forgot-password' | 'reset-password'
  const [recovering, setRecovering] = useState(isRecoveryLink())

  // Recovery links can also arrive after mount (redirect from Supabase).
  useEffect(() => {
    function check() {
      if (isRecoveryLink()) {
        setRecovering(true)
        setAuthScreen('reset-password')
        // Clear the hash so refreshes don't re-trigger the reset screen.
        history.replaceState(null, '', window.location.pathname + window.location.search)
      }
    }
    check()
    window.addEventListener('hashchange', check)
    return () => window.removeEventListener('hashchange', check)
  }, [])

  if (authScreen === 'register') return <Register onDone={() => setAuthScreen(null)} />
  if (authScreen === 'forgot-password') return <ForgotPassword onDone={() => setAuthScreen(null)} />
  if (authScreen === 'reset-password' || recovering)
    return <ResetPassword onDone={() => { setRecovering(false); setAuthScreen(null) }} />

  return (
    <AuthProvider>
      <AppRoutes onRegister={() => setAuthScreen('register')} onForgotPassword={() => setAuthScreen('forgot-password')} />
    </AuthProvider>
  )
}
