import RoleLayout from './RoleLayout.jsx'
import StudentMain from '../pages/student/Main/StudentMain.jsx'
import StudentUpload from '../pages/student/Upload/StudentUpload.jsx'
import StudentProfile from '../pages/student/Profile/StudentProfile.jsx'
import { Home, FilePlus2, CircleUserRound } from 'lucide-react'

// Student navigation: Main, New Print (prominent centre tab), Profile.
export default function StudentLayout() {
  return (
    <RoleLayout
      items={[
        { key: 'main', label: 'Main', icon: Home, render: () => <StudentMain /> },
        { key: 'upload', label: 'New Print', icon: FilePlus2, prominent: true, render: () => <StudentUpload /> },
        { key: 'profile', label: 'Profile', icon: CircleUserRound, render: () => <StudentProfile /> },
      ]}
    />
  )
}
