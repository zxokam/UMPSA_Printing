import { useAuth } from '../hooks/useAuth.js'
import Loading from '../components/Loading/Loading.jsx'
import Login from '../pages/auth/Login/Login.jsx'
import StudentLayout from '../layouts/StudentLayout.jsx'
import StaffLayout from '../layouts/StaffLayout.jsx'
import AdminLayout from '../layouts/AdminLayout.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'

// Route table: picks the layout for the signed-in user's role.
// (No router library; the app is a small fixed set of role tabs. If real URLs
// are needed later, swap this for react-router without touching the pages.)
export default function AppRoutes({ onRegister, onForgotPassword }) {
  const { profile, loading } = useAuth()

  if (loading) return <Loading />
  if (!profile) return <Login onRegister={onRegister} onForgotPassword={onForgotPassword} />

  switch (profile.role) {
    case 'admin':
      return (
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminLayout />
        </ProtectedRoute>
      )
    case 'staff':
      return (
        <ProtectedRoute allowedRoles={['staff']}>
          <StaffLayout />
        </ProtectedRoute>
      )
    default:
      return (
        <ProtectedRoute allowedRoles={['student']}>
          <StudentLayout />
        </ProtectedRoute>
      )
  }
}
