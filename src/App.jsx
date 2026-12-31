import { useState } from 'react'
import { useStore } from './store'
import Login from './components/Login'
import Shell from './components/Shell'
import Students from './views/Students'
import Recitation from './views/Recitation'
import Attendance from './views/Attendance'
import Reports from './views/Reports'
import StudentHome from './views/StudentHome'
import StudentMushaf from './views/StudentMushaf'
import StudentHistory from './views/StudentHistory'

const TEACHER_TABS = [
  { id: 'students', label: 'الطلاب', icon: '👥' },
  { id: 'recite', label: 'التسميع', icon: '📖' },
  { id: 'attendance', label: 'الحضور', icon: '🗓️' },
  { id: 'reports', label: 'التقارير', icon: '📊' },
]
const STUDENT_TABS = [
  { id: 'home', label: 'الرئيسية', icon: '🏠' },
  { id: 'mushaf', label: 'المصحف', icon: '📖' },
  { id: 'history', label: 'السجل', icon: '📝' },
]

export default function App() {
  const { db } = useStore()
  const [tab, setTab] = useState(null)
  const [reciteFor, setReciteFor] = useState(null)
  const [profile, setProfile] = useState(null)

  if (!db.auth) return <Login />
  const teacher = db.auth.role === 'teacher'
  const tabs = teacher ? TEACHER_TABS : STUDENT_TABS
  const cur = tabs.some((t) => t.id === tab) ? tab : tabs[0].id

  const startRecite = (id) => { setReciteFor(id); setTab('recite') }
  const openProfile = (id) => { setProfile(id); setTab('students') }

  return (
    <Shell tabs={tabs} tab={cur} setTab={(t) => { if (t === 'students') setProfile(null); setTab(t) }}>
      {teacher ? (
        <>
          {cur === 'students' && <Students profile={profile} setProfile={setProfile} onRecite={startRecite} />}
          {cur === 'recite' && <Recitation studentId={reciteFor} setStudentId={setReciteFor} onDone={openProfile} />}
          {cur === 'attendance' && <Attendance />}
          {cur === 'reports' && <Reports onOpen={openProfile} />}
        </>
      ) : (
        <>
          {cur === 'home' && <StudentHome goMushaf={() => setTab('mushaf')} />}
          {cur === 'mushaf' && <StudentMushaf />}
          {cur === 'history' && <StudentHistory />}
        </>
      )}
    </Shell>
  )
}
