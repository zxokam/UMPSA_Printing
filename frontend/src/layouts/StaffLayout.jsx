import { useState } from 'react'
import RoleLayout from './RoleLayout.jsx'
import { useAuth } from '../hooks/useAuth.js'
import FacultyMain from '../pages/staff/faculty/Main/FacultyMain.jsx'
import FacultyProfile from '../pages/staff/faculty/Profile/FacultyProfile.jsx'
import PersonalMain from '../pages/staff/personal/Main/PersonalMain.jsx'
import PersonalProfile from '../pages/staff/personal/Profile/PersonalProfile.jsx'
import { Home, CircleUserRound } from 'lucide-react'

// Staff navigation: Main, Profile. The station_type of the signed-in staff
// member's printing station picks the faculty or personal page set.
export default function StaffLayout() {
  const { profile, session } = useAuth()
  const [stationType] = useState(profile?.station_type ?? 'faculty')

  const facultyItems = [
    { key: 'main', label: 'Main', icon: Home, render: () => <FacultyMain /> },
    { key: 'profile', label: 'Profile', icon: CircleUserRound, render: () => <FacultyProfile /> },
  ]
  const personalItems = [
    { key: 'main', label: 'Main', icon: Home, render: () => <PersonalMain session={session} /> },
    { key: 'profile', label: 'Profile', icon: CircleUserRound, render: () => <PersonalProfile /> },
  ]

  return <RoleLayout items={stationType === 'personal' ? personalItems : facultyItems} />
}
