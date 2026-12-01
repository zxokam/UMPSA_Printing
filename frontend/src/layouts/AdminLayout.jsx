import RoleLayout from './RoleLayout.jsx'
import AdminMain from '../pages/admin/Main/AdminMain.jsx'
import AdminLocation from '../pages/admin/Location/AdminLocation.jsx'
import AdminUsers from '../pages/admin/Users/AdminUsers.jsx'
import AdminProfile from '../pages/admin/Profile/AdminProfile.jsx'
import { LayoutDashboard, MapPin, Users, CircleUserRound } from 'lucide-react'

// Administrator navigation: Main, Location, Users, Profile.
export default function AdminLayout() {
  return (
    <RoleLayout
      items={[
        { key: 'main', label: 'Main', icon: LayoutDashboard, render: () => <AdminMain /> },
        { key: 'location', label: 'Location', icon: MapPin, render: () => <AdminLocation /> },
        { key: 'users', label: 'Users', icon: Users, render: () => <AdminUsers /> },
        { key: 'profile', label: 'Profile', icon: CircleUserRound, render: () => <AdminProfile /> },
      ]}
    />
  )
}
