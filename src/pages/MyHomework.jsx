import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle, XCircle, Clock } from 'lucide-react'
import { useApp } from '../context/AppContext'

const TODAY = new Date().toISOString().split('T')[0]

export default function MyHomework() {
  const { homework, submissions, subjects, currentMember, toggleSubmission } = useApp()

  const mySubmissions = useMemo(() => {
    if (!currentMember) return []

    return homework.map(hw => {
      const subject = subjects.find(s => s.id === hw.subjectId)
      const sub = submissions.find(s => s.homeworkId === hw.id && s.memberId === currentMember.id)
      const overdue = hw.dueDate < TODAY
      const soon = hw.dueDate <= new Date(Date.now() + 3*24*60*60*1000).toISOString().split('T')[0] && !overdue

      return { ...hw, subject, submission: sub, overdue, soon }
    }).sort((a, b) => {
      // Sort: not submitted + overdue first, then by due date
      if (a.submission?.submitted !== b.submission?.submitted) {
        return a.submission?.submitted ? 1 : -1
      }
      return new Date(a.dueDate) - new Date(b.dueDate)
    })
  }, [homework, submissions, subjects, currentMember])

  const stats = useMemo(() => {
    const total = mySubmissions.length
    const submitted = mySubmissions.filter(h => h.submission?.submitted).length
    const pending = total - submitted
    const overdue = mySubmissions.filter(h => !h.submission?.submitted && h.overdue).length

    return { total, submitted, pending, overdue }
  }, [mySubmissions])

  const handleToggle = async (hw) => {
    if (!currentMember) return
    await toggleSubmission(hw.id, currentMember.id, !hw.submission?.submitted)
  }

  if (!currentMember) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="card text-center">
          <p className="text-slate-500 dark:text-slate-400">
            ไม่พบข้อมูลสมาชิก กรุณาติดต่อผู้ดูแลระบบ
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold">งานของฉัน</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">รายการงานที่ต้องส่งทั้งหมด</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{stats.total}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">งานทั้งหมด</p>
        </div>
        <div className="card">
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{stats.submitted}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">ส่งแล้ว</p>
        </div>
        <div className="card">
          <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{stats.pending}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">รอส่ง</p>
        </div>
        <div className="card">
          <p className="text-2xl font-bold text-red-600 dark:text-red-400">{stats.overdue}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">เกินกำหนด</p>
        </div>
      </div>

      {/* Homework List */}
      <div className="space-y-3">
        {mySubmissions.map(hw => (
          <div
            key={hw.id}
            className={`card hover:shadow-lg transition-all ${
              hw.submission?.submitted
                ? 'border-l-4 border-emerald-500'
                : hw.overdue
                ? 'border-l-4 border-red-500'
                : hw.soon
                ? 'border-l-4 border-amber-500'
                : ''
            }`}
          >
            <div className="flex items-start gap-4">
              {/* Icon */}
              <div className="text-3xl">{hw.subject?.icon || '📝'}</div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <Link
                      to={`/subjects/${hw.subjectId}/homework/${hw.id}`}
                      className="font-semibold text-slate-800 dark:text-slate-100 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                    >
                      {hw.title}
                    </Link>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {hw.subject?.name}
                    </p>
                  </div>

                  {/* Submit Button */}
                  <button
                    onClick={() => handleToggle(hw)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-medium text-sm transition-all ${
                      hw.submission?.submitted
                        ? 'bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-800'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600'
                    }`}
                  >
                    {hw.submission?.submitted ? (
                      <>
                        <CheckCircle size={16} />
                        ส่งแล้ว
                      </>
                    ) : (
                      <>
                        <XCircle size={16} />
                        ยังไม่ส่ง
                      </>
                    )}
                  </button>
                </div>

                {/* Description */}
                {hw.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-2 line-clamp-2">
                    {hw.description}
                  </p>
                )}

                {/* Footer */}
                <div className="flex items-center gap-3 text-xs">
                  <span className="flex items-center gap-1">
                    <Clock size={14} className="text-slate-400" />
                    <span className={`${
                      hw.overdue
                        ? 'text-red-600 dark:text-red-400 font-semibold'
                        : hw.soon
                        ? 'text-amber-600 dark:text-amber-400 font-semibold'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}>
                      {hw.overdue ? '⚠ เกินกำหนด: ' : hw.soon ? '⏰ ใกล้ครบ: ' : ''}
                      {hw.dueDate}
                    </span>
                  </span>

                  {hw.submission?.submitted && hw.submission?.submittedAt && (
                    <span className="text-slate-400">
                      • ส่งเมื่อ {new Date(hw.submission.submittedAt).toLocaleDateString('th-TH')}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}

        {mySubmissions.length === 0 && (
          <div className="card text-center py-12">
            <p className="text-slate-400 text-sm">ยังไม่มีการบ้าน</p>
          </div>
        )}
      </div>
    </div>
  )
}
