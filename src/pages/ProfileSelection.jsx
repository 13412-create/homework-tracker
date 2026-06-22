import { useNavigate } from 'react-router-dom'
import { User } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'

export default function ProfileSelection() {
  const { members, setSelectedProfile } = useApp()
  const { user } = useAuth()
  const navigate = useNavigate()

  const handleSelectProfile = (member) => {
    setSelectedProfile(member)
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8 animate-fade-in">
          <div className="text-5xl mb-4">👤</div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">
            เลือก Profile
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            เข้าสู่ระบบในฐานะ: {user?.displayName || user?.email}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {members.map(member => (
            <button
              key={member.id}
              onClick={() => handleSelectProfile(member)}
              className="card hover:shadow-lg hover:scale-105 transition-all duration-200 text-center cursor-pointer active:scale-95"
            >
              <div className="flex flex-col items-center gap-3">
                {member.photoURL ? (
                  <img
                    src={member.photoURL}
                    alt={member.name}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                    <User size={32} className="text-primary-600 dark:text-primary-400" />
                  </div>
                )}

                <div>
                  <p className="font-semibold text-sm text-slate-800 dark:text-slate-100">
                    {member.name}
                  </p>
                  <div className="flex items-center justify-center gap-2 mt-1">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      เลขที่ {member.studentNumber}
                    </span>
                    {member.className && (
                      <>
                        <span className="text-xs text-slate-400">•</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {member.className}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>

        {members.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <p>ยังไม่มีสมาชิกในระบบ</p>
          </div>
        )}
      </div>
    </div>
  )
}
