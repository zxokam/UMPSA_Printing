import { useState } from 'react'
import { AuthProvider } from './contexts/AuthContext.jsx'
import AppRoutes from './routes/AppRoutes.jsx'
import Login from './pages/auth/Login/Login.jsx'
import Register from './pages/auth/Register/Register.jsx'
import ForgotPassword from './pages/auth/ForgotPassword/ForgotPassword.jsx'
import './styles/global.css'

// App.jsx manages structure only: providers, routing, auth-entry screens.
// main.jsx only mounts the application.

export default function App() {
  const [authScreen, setAuthScreen] = useState(null) // null | 'register' | 'forgot-password'

  if (authScreen === 'register') return <Register onDone={() => setAuthScreen(null)} />
  if (authScreen === 'forgot-password') return <ForgotPassword onDone={() => setAuthScreen(null)} />

  return (
    <AuthProvider>
      <AppRoutes onRegister={() => setAuthScreen('register')} onForgotPassword={() => setAuthScreen('forgot-password')} />
    </AuthProvider>
  )
}
