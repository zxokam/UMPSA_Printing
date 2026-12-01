import { useAuth } from '../hooks/useAuth.js'
import Loading from '../components/Loading/Loading.jsx'

// Frontend role guard. Backend authorization stays enforced by Supabase RLS;
// this only hides pages the current role has no access to.
export default function ProtectedRoute({ allowedRoles, children }) {
  const { profile, loading } = useAuth()

  if (loading) return <Loading />
  if (!profile) return <LoginRedirect />
  if (allowedRoles && !allowedRoles.includes(profile.role)) {
    return <p className="error-note">You do not have access to this page.</p>
  }
  return children
}

function LoginRedirect() {
  window.location.hash = '#/login'
  return null
}
