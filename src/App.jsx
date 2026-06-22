import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Login from './pages/Login'
import ProfileSelection from './pages/ProfileSelection'
import Dashboard from './pages/Dashboard'
import MyHomework from './pages/MyHomework'
import Subjects from './pages/Subjects'
import SubjectDetail from './pages/SubjectDetail'
import HomeworkDetail from './pages/HomeworkDetail'
import Members from './pages/Members'
import CalendarPage from './pages/Calendar'
import Reports from './pages/Reports'
import Settings from './pages/Settings'
import Profile from './pages/Profile'
import AdminPanel from './pages/AdminPanel'
import { useApp } from './context/AppContext'
import { useAuth } from './context/AuthContext'

function ProtectedRoute({ children }) {
  const { user, loading: authLoading } = useAuth()
  const { selectedProfile, loading: appLoading, isAdmin } = useApp()

  if (authLoading || appLoading) return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
      <div className="text-center animate-fade-in">
        <div className="text-5xl mb-4 animate-bounce">📚</div>
        <p className="text-slate-500 dark:text-slate-400 text-sm">กำลังโหลด...</p>
      </div>
    </div>
  )

  if (!user) return <Navigate to="/login" replace />

  // Admin ไม่ต้องเลือก profile
  if (!isAdmin && !selectedProfile) return <Navigate to="/select-profile" replace />

  return children
}

export default function App() {
  const { loading } = useApp()
  const { user, loading: authLoading } = useAuth()

  if (authLoading || loading) return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
      <div className="text-center animate-fade-in">
        <div className="text-5xl mb-4 animate-bounce">📚</div>
        <p className="text-slate-500 dark:text-slate-400 text-sm">กำลังโหลด...</p>
      </div>
    </div>
  )

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/select-profile" element={user ? <ProfileSelection /> : <Navigate to="/login" replace />} />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="my-homework" element={<MyHomework />} />
        <Route path="subjects" element={<Subjects />} />
        <Route path="subjects/:id" element={<SubjectDetail />} />
        <Route path="subjects/:subjectId/homework/:hwId" element={<HomeworkDetail />} />
        <Route path="members" element={<Members />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
        <Route path="profile" element={<Profile />} />
        <Route path="admin" element={<AdminPanel />} />
      </Route>
    </Routes>
  )
}
