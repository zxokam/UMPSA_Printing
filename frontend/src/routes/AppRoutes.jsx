import { useAuth } from '../hooks/useAuth.js'
import Loading from '../components/Loading/Loading.jsx'
import Login from '../pages/auth/Login/Login.jsx'
import StudentLayout from '../layouts/StudentLayout.jsx'
import StaffLayout from '../layouts/StaffLayout.jsx'
import AdminLayout from '../layouts/AdminLayout.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'

// Route table: picks the layout for the signed-in user's role.
// Staff-role users can switch between Student and Staff Mode from their
// profile (active_mode); the layout follows that choice without re-login.
// Mode switching never grants permissions — RLS stays the enforcement layer.
export default function AppRoutes({ onRegister, onForgotPassword }) {
  const { profile, loading } = useAuth()

  if (loading) return <Loading />
  if (!profile) return <Login onRegister={onRegister} onForgotPassword={onForgotPassword} />

  // Staff in Student Mode see the student UI; admins always see admin.
  const showStaffView = profile.role === 'staff' && profile.active_mode === 'staff'

  switch (profile.role) {
    case 'admin':
      return (
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminLayout />
        </ProtectedRoute>
      )
    case 'staff':
      return showStaffView ? (
        <ProtectedRoute allowedRoles={['staff']}>
          <StaffLayout />
        </ProtectedRoute>
      ) : (
        <StudentLayout />
      )
    default:
      return (
        <ProtectedRoute allowedRoles={['student']}>
          <StudentLayout />
        </ProtectedRoute>
      )
  }
}
