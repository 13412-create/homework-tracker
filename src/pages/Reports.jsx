import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, RadialBarChart, RadialBar, PieChart, Pie, Legend } from 'recharts'
import { useApp } from '../context/AppContext'

const COLORS = ['#3b82f6','#10b981','#f59e0b','#8b5cf6','#ef4444','#06b6d4','#f97316']
const TODAY  = new Date().toISOString().split('T')[0]

export default function Reports() {
  const { subjects, homework, submissions, members } = useApp()

  const subjectStats = useMemo(() =>
    subjects.map((s,i) => {
      const hw = homework.filter(h => h.subjectId === s.id)
      const subs = submissions.filter(sub => hw.some(h => h.id === sub.homeworkId))
      const done = subs.filter(s => s.submitted).length
      const total = subs.length
      return {
        name: s.name.length > 6 ? s.name.slice(0,6)+'…' : s.name,
        fullName: s.name,
        icon: s.icon,
        color: s.color || COLORS[i % COLORS.length],
        งาน: hw.length,
        ส่งแล้ว: done,
        ยังไม่ส่ง: total - done,
        pct: total > 0 ? Math.round((done/total)*100) : 0,
      }
    }), [subjects, homework, submissions])

  const totalSub  = submissions.filter(s => s.submitted).length
  const totalPend = submissions.length - totalSub
  const overdue = homework.filter(h => h.dueDate < TODAY).length

  const pieData = [
    { name: 'ส่งแล้ว',   value: totalSub },
    { name: 'ยังไม่ส่ง', value: totalPend },
  ]

  const memberStats = useMemo(() =>
    members.map(m => {
      const subs = submissions.filter(s => s.memberId === m.id)
      const done = subs.filter(s => s.submitted).length
      return { name: m.name, done, total: subs.length, pct: subs.length > 0 ? Math.round((done/subs.length)*100) : 0 }
    }).sort((a,b) => b.pct - a.pct), [members, submissions])

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold">รายงาน & สถิติ</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">ภาพรวมการส่งงานทั้งหมด</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label:'การบ้านทั้งหมด', value: homework.length,    color:'text-primary-600' },
          { label:'ส่งแล้ว',        value: totalSub,           color:'text-emerald-600' },
          { label:'ยังไม่ส่ง',      value: totalPend,          color:'text-red-600' },
          { label:'เลยกำหนด',       value: overdue,            color:'text-amber-600' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card text-center">
            <p className={`text-3xl font-bold ${color}`}>{value}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Bar: homework count per subject */}
        <div className="card">
          <h2 className="font-semibold text-sm mb-3">การบ้านแต่ละวิชา</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={subjectStats} margin={{ left:-20 }}>
              <XAxis dataKey="name" tick={{ fontSize:11 }} />
              <YAxis tick={{ fontSize:11 }} allowDecimals={false} />
              <Tooltip formatter={(v, n, { payload }) => [v, payload?.fullName || n]} />
              <Bar dataKey="งาน" radius={[6,6,0,0]}>
                {subjectStats.map((s,i) => <Cell key={i} fill={s.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie: overall submission */}
        <div className="card">
          <h2 className="font-semibold text-sm mb-3">อัตราการส่งงานรวม</h2>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value"
                label={({ name, percent }) => `${(percent*100).toFixed(0)}%`} labelLine={false}>
                <Cell fill="#10b981" />
                <Cell fill="#ef4444" />
              </Pie>
              <Legend iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Submission rate per subject */}
      <div className="card">
        <h2 className="font-semibold text-sm mb-3">อัตราส่งงานแต่ละวิชา</h2>
        <div className="space-y-3">
          {subjectStats.map(s => (
            <div key={s.name}>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium">{s.icon} {s.fullName}</span>
                <span className="text-slate-500 dark:text-slate-400">{s.ส่งแล้ว}/{s.ส่งแล้ว+s.ยังไม่ส่ง} ({s.pct}%)</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                <div className="h-full rounded-full transition-all duration-700" style={{ width:`${s.pct}%`, backgroundColor: s.color }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Member ranking */}
      <div className="card overflow-x-auto">
        <h2 className="font-semibold text-sm mb-3">อันดับการส่งงานของสมาชิก</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-400 border-b border-slate-100 dark:border-slate-700">
              <th className="pb-2 font-medium">#</th>
              <th className="pb-2 font-medium">ชื่อ</th>
              <th className="pb-2 font-medium text-right">ส่งแล้ว</th>
              <th className="pb-2 font-medium text-right">%</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
            {memberStats.map((m,i) => (
              <tr key={m.name} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                <td className="py-2.5 text-slate-400 font-medium w-8">{i+1}</td>
                <td className="py-2.5 font-medium">{m.name}</td>
                <td className="py-2.5 text-right text-slate-500 dark:text-slate-400">{m.done}/{m.total}</td>
                <td className="py-2.5 text-right">
                  <span className={m.pct >= 80 ? 'badge-green' : m.pct >= 50 ? 'badge-yellow' : 'badge-red'}>{m.pct}%</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
