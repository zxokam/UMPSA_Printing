import RoleLayout from './RoleLayout.jsx'
import StudentMain from '../pages/student/Main/StudentMain.jsx'
import StudentUpload from '../pages/student/Upload/StudentUpload.jsx'
import StudentProfile from '../pages/student/Profile/StudentProfile.jsx'

// Student navigation: Main, New Print (Upload), Profile.
export default function StudentLayout() {
  return (
    <RoleLayout
      items={[
        { key: 'main', label: 'Main', render: () => <StudentMain /> },
        { key: 'upload', label: 'New Print', render: () => <StudentUpload /> },
        { key: 'profile', label: 'Profile', render: () => <StudentProfile /> },
      ]}
    />
  )
}
