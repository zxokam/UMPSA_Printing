import { createContext, useContext, useEffect, useState } from 'react'
import * as authService from '../services/authService.js'
import { fetchProfile } from '../services/userService.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    authService.getSession().then((s) => setSession(s))
    const { data: sub } = authService.onAuthChange((s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    let cancelled = false
    if (!session?.user) {
      setProfile(null)
      setLoading(false)
      return
    }
    fetchProfile(session.user.id).then((data) => {
      if (!cancelled) {
        setProfile(data)
        setLoading(false)
      }
    })
    return () => { cancelled = true }
  }, [session])

  async function refreshProfile() {
    if (!session?.user) return
    const data = await fetchProfile(session.user.id)
    setProfile(data)
  }

  return (
    <AuthContext.Provider value={{ session, profile, loading, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
