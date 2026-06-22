import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, BookOpen, Users, Calendar, BarChart2, Settings, Menu, Moon, Sun, X, LogOut, User, ClipboardCheck, Shield } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'

const NAV = [
  { to: '/',          icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/subjects',  icon: BookOpen,        label: 'รายวิชา' },
  { to: '/members',   icon: Users,           label: 'สมาชิก', adminOnly: true },
  { to: '/calendar',  icon: Calendar,        label: 'ปฏิทิน' },
  { to: '/reports',   icon: BarChart2,       label: 'รายงาน', adminOnly: true },
  { to: '/admin',     icon: Shield,          label: 'Admin Panel', adminOnly: true },
  { to: '/settings',  icon: Settings,        label: 'ตั้งค่า', adminOnly: true },
]

export default function Layout() {
  const { theme, toggleTheme, isAdmin, selectedProfile, setSelectedProfile, getTodayAssigned, canEditHomework } = useApp()
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const close = () => setOpen(false)

  const todayAssigned = getTodayAssigned()
  const canEdit = canEditHomework()

  // Display name: selectedProfile.name หรือ user.displayName (สำหรับ admin)
  const displayName = selectedProfile?.name || user?.displayName || user?.email?.split('@')[0] || 'User'
  const displayPhoto = selectedProfile?.photoURL || user?.photoURL

  const handleLogout = async () => {
    try {
      await signOut()
      setSelectedProfile(null)
      navigate('/login')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const handleSwitchProfile = () => {
    setSelectedProfile(null)
    setShowProfileMenu(false)
    navigate('/select-profile')
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex">
      {open && <div className="fixed inset-0 bg-black/40 z-20 lg:hidden" onClick={close} />}

      <aside className={`fixed top-0 left-0 h-full w-60 z-30 flex flex-col glass border-r border-slate-200 dark:border-slate-700 transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="flex items-center gap-2.5 px-5 py-4 border-b border-slate-200 dark:border-slate-700">
          <span className="text-2xl">📚</span>
          <span className="font-bold text-primary-600 dark:text-primary-400 leading-tight">Homework<br/>Tracker</span>
          <button onClick={close} className="ml-auto lg:hidden p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"><X size={16}/></button>
        </div>

        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {NAV.filter(item => {
            if (item.adminOnly && !isAdmin) return false
            if (item.memberOnly && isAdmin) return false
            return true
          }).map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={close}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-primary-600 text-white shadow-md'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/60'
                }`
              }>
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-700 text-xs text-slate-400 text-center">v1.0.0</div>
      </aside>

      <div className="flex-1 lg:ml-60 flex flex-col min-h-screen">
        <header className="sticky top-0 z-10 glass border-b border-slate-200 dark:border-slate-700 px-4 py-3 flex items-center justify-between">
          <button onClick={() => setOpen(true)} className="lg:hidden p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700">
            <Menu size={18} />
          </button>
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 hidden lg:block">Homework Tracker</span>
            {!isAdmin && todayAssigned !== null && (
              <div className={`text-xs px-3 py-1 rounded-full ${canEdit ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'}`}>
                {canEdit ? '🎉 วันนี้คุณแก้การบ้านได้!' : `📅 วันนี้ได้ที่ ${todayAssigned}`}
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggleTheme} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors" title="Toggle theme">
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                {displayPhoto ? (
                  <img src={displayPhoto} alt="Profile" className="w-8 h-8 rounded-full object-cover" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm font-bold select-none">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                )}
              </button>

              {showProfileMenu && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setShowProfileMenu(false)} />
                  <div className="absolute right-0 mt-2 w-56 glass rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-2 z-30 animate-fade-in">
                    <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-700">
                      <p className="font-medium text-slate-800 dark:text-slate-100 text-sm truncate">
                        {displayName}
                      </p>
                      {selectedProfile && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          เลขที่ {selectedProfile.studentNumber} {selectedProfile.className && `• ${selectedProfile.className}`}
                        </p>
                      )}
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{user?.email}</p>
                      {isAdmin && (
                        <span className="inline-block mt-1 text-xs bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 px-2 py-0.5 rounded-full">
                          Admin
                        </span>
                      )}
                    </div>
                    {!isAdmin && (
                      <button
                        onClick={handleSwitchProfile}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                      >
                        <User size={16} />
                        เปลี่ยน Profile
                      </button>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                    >
                      <LogOut size={16} />
                      ออกจากระบบ
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
