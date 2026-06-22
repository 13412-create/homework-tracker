import { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'

const DAYS_TH = ['อา','จ','อ','พ','พฤ','ศ','ส']
const MONTHS_TH = ['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม']

export default function CalendarPage() {
  const { homework, subjects, submissions } = useApp()
  const today = new Date()
  const [cur, setCur] = useState({ y: today.getFullYear(), m: today.getMonth() })
  const [selected, setSelected] = useState(null)

  const hwByDate = useMemo(() => {
    const map = {}
    homework.forEach(h => {
      if (!map[h.dueDate]) map[h.dueDate] = []
      map[h.dueDate].push(h)
    })
    return map
  }, [homework])

  const days = useMemo(() => {
    const first = new Date(cur.y, cur.m, 1)
    const last  = new Date(cur.y, cur.m + 1, 0)
    const cells = []
    for (let i = 0; i < first.getDay(); i++) cells.push(null)
    for (let d = 1; d <= last.getDate(); d++) cells.push(d)
    return cells
  }, [cur])

  const fmtDate = (d) => {
    const dd = String(d).padStart(2,'0')
    const mm = String(cur.m + 1).padStart(2,'0')
    return `${cur.y}-${mm}-${dd}`
  }

  const todayStr = today.toISOString().split('T')[0]

  const selectedHw = useMemo(() => {
    if (!selected) return []
    return (hwByDate[fmtDate(selected)] || []).map(h => {
      const sub = subjects.find(s => s.id === h.subjectId)
      const subs = submissions.filter(s => s.homeworkId === h.id)
      const done = subs.filter(s => s.submitted).length
      return { ...h, subject: sub, done, total: subs.length }
    })
  }, [selected, hwByDate, subjects, submissions, cur])

  const prev = () => setCur(c => c.m === 0 ? { y: c.y-1, m: 11 } : { y: c.y, m: c.m-1 })
  const next = () => setCur(c => c.m === 11 ? { y: c.y+1, m: 0 } : { y: c.y, m: c.m+1 })

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold">ปฏิทิน</h1>

      <div className="card">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <button onClick={prev} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"><ChevronLeft size={18}/></button>
          <h2 className="font-semibold">{MONTHS_TH[cur.m]} {cur.y + 543}</h2>
          <button onClick={next} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"><ChevronRight size={18}/></button>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 mb-2">
          {DAYS_TH.map((d,i) => (
            <div key={d} className={`text-center text-xs font-medium py-1 ${i===0 ? 'text-red-500' : i===6 ? 'text-blue-500' : 'text-slate-400'}`}>{d}</div>
          ))}
        </div>

        {/* Cells */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((d, i) => {
            if (!d) return <div key={`e${i}`} />
            const dateStr = fmtDate(d)
            const hw = hwByDate[dateStr] || []
            const isToday = dateStr === todayStr
            const isSel   = selected === d
            return (
              <button key={d} onClick={() => setSelected(isSel ? null : d)}
                className={`relative min-h-[52px] p-1 rounded-xl text-left transition-all duration-150 border ${
                  isSel   ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30' :
                  isToday ? 'border-primary-300 bg-primary-50/50 dark:bg-primary-900/20 dark:border-primary-700' :
                  'border-transparent hover:bg-slate-50 dark:hover:bg-slate-700/40'
                }`}>
                <span className={`text-xs font-medium ${isToday ? 'text-primary-600 dark:text-primary-400' : i%7===0 ? 'text-red-500' : 'text-slate-600 dark:text-slate-300'}`}>{d}</span>
                <div className="mt-0.5 space-y-0.5">
                  {hw.slice(0,2).map(h => {
                    const sub = subjects.find(s => s.id === h.subjectId)
                    return (
                      <div key={h.id} className="text-[10px] px-1 py-0.5 rounded truncate text-white font-medium leading-tight"
                        style={{ backgroundColor: sub?.color || '#3b82f6' }}>
                        {h.title.slice(0,8)}
                      </div>
                    )
                  })}
                  {hw.length > 2 && <div className="text-[10px] text-slate-400 px-1">+{hw.length-2}</div>}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Selected day detail */}
      {selected && selectedHw.length > 0 && (
        <div className="card space-y-3 animate-slide-in">
          <h3 className="font-semibold text-sm">งานวันที่ {selected} {MONTHS_TH[cur.m]} {cur.y + 543}</h3>
          {selectedHw.map(hw => (
            <Link key={hw.id} to={`/subjects/${hw.subjectId}/homework/${hw.id}`}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors border border-slate-100 dark:border-slate-700">
              <span className="text-xl">{hw.subject?.icon}</span>
              <div className="flex-1">
                <p className="text-sm font-medium">{hw.title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{hw.subject?.name}</p>
              </div>
              <span className={hw.done === hw.total && hw.total > 0 ? 'badge-green' : 'badge-red'}>
                {hw.done}/{hw.total}
              </span>
            </Link>
          ))}
        </div>
      )}
      {selected && selectedHw.length === 0 && (
        <div className="card text-center py-6 text-slate-400 text-sm animate-slide-in">ไม่มีการบ้านครบกำหนดวันนี้</div>
      )}
    </div>
  )
}
