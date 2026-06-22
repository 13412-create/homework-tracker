import { useState, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ChevronLeft, CheckCircle2, XCircle, CheckCheck, X } from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function HomeworkDetail() {
  const { subjectId, hwId } = useParams()
  const { subjects, homework, members, submissions, toggleSubmission, bulkToggle } = useApp()
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  const subject = subjects.find(s => s.id === subjectId)
  const hw = homework.find(h => h.id === hwId)

  const list = useMemo(() => {
    return members
      .filter(m => m.name.toLowerCase().includes(search.toLowerCase()))
      .map(m => {
        const sub = submissions.find(s => s.homeworkId === hwId && s.memberId === m.id)
        return { ...m, submitted: sub?.submitted || false, submittedAt: sub?.submittedAt }
      })
      .filter(m => filter === 'all' ? true : filter === 'done' ? m.submitted : !m.submitted)
  }, [members, submissions, hwId, filter, search])

  const done  = useMemo(() => submissions.filter(s => s.homeworkId === hwId && s.submitted).length, [submissions, hwId])
  const total = members.length

  if (!hw) return <div className="card text-center py-12 text-slate-400">ไม่พบการบ้าน</div>

  const pct = total > 0 ? Math.round((done / total) * 100) : 0

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 flex-wrap">
        <Link to={`/subjects/${subjectId}`} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700">
          <ChevronLeft size={18} />
        </Link>
        <div className="flex-1">
          <p className="text-xs text-slate-500 dark:text-slate-400">{subject?.icon} {subject?.name}</p>
          <h1 className="text-xl font-bold">{hw.title}</h1>
          {hw.description && <p className="text-sm text-slate-500 dark:text-slate-400">{hw.description}</p>}
          <p className="text-sm text-slate-500 dark:text-slate-400">📅 ครบกำหนด: {hw.dueDate}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium">ส่งแล้ว {done}/{total} คน ({pct}%)</span>
          <div className="flex gap-2">
            <button onClick={() => bulkToggle(hwId, true)}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-900/40 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-400 rounded-lg transition-colors font-medium">
              <CheckCheck size={13} /> ทำเครื่องหมายทั้งหมด
            </button>
            <button onClick={() => bulkToggle(hwId, false)}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-red-100 hover:bg-red-200 dark:bg-red-900/40 dark:hover:bg-red-900/60 text-red-700 dark:text-red-400 rounded-lg transition-colors font-medium">
              <X size={13} /> รีเซ็ตทั้งหมด
            </button>
          </div>
        </div>
        <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
          <div className="h-full rounded-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${pct}%` }} />
        </div>
      </div>

      {/* Filter + Search */}
      <div className="flex gap-2 flex-wrap">
        <div className="flex rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 text-sm">
          {[['all','ทั้งหมด'],['done','ส่งแล้ว'],['pending','ยังไม่ส่ง']].map(([v,l]) => (
            <button key={v} onClick={() => setFilter(v)}
              className={`px-3 py-2 transition-colors font-medium ${filter===v ? 'bg-primary-600 text-white' : 'hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400'}`}>
              {l}
            </button>
          ))}
        </div>
        <input className="input flex-1 min-w-40" placeholder="ค้นหาชื่อ..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Member list */}
      <div className="card divide-y divide-slate-100 dark:divide-slate-700/50 p-0 overflow-hidden">
        {list.map((m, i) => (
          <div key={m.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
            <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-400 flex items-center justify-center text-sm font-bold shrink-0">
              {i + 1}
            </div>
            <p className="flex-1 text-sm font-medium">{m.name}</p>
            {m.submitted && m.submittedAt && (
              <span className="text-xs text-slate-400 hidden sm:block">
                {new Date(m.submittedAt).toLocaleDateString('th-TH', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' })}
              </span>
            )}
            <button onClick={() => toggleSubmission(hwId, m.id, !m.submitted)}
              className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-medium transition-all duration-200 ${
                m.submitted
                  ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-200'
                  : 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 hover:bg-red-200'
              }`}>
              {m.submitted ? <><CheckCircle2 size={13} /> ส่งแล้ว</> : <><XCircle size={13} /> ยังไม่ส่ง</>}
            </button>
          </div>
        ))}
        {list.length === 0 && <div className="py-8 text-center text-sm text-slate-400">ไม่พบสมาชิก</div>}
      </div>
    </div>
  )
}
