import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { BookOpen, ClipboardList, Clock, UserX } from 'lucide-react'
import { useApp } from '../context/AppContext'

const TODAY = new Date().toISOString().split('T')[0]
const SOON  = new Date(Date.now() + 7*24*60*60*1000).toISOString().split('T')[0]

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      </div>
    </div>
  )
}

const COLORS = ['#3b82f6','#10b981','#f59e0b','#8b5cf6','#ef4444','#06b6d4','#f97316']

export default function Dashboard() {
  const { subjects, members, homework, submissions } = useApp()

  const upcoming = useMemo(() => homework.filter(h => h.dueDate >= TODAY && h.dueDate <= SOON), [homework])

  const totalNotSubmitted = useMemo(() =>
    submissions.filter(s => !s.submitted).length, [submissions])

  const barData = useMemo(() =>
    subjects.map(s => ({
      name: s.name.length > 6 ? s.name.slice(0,6)+'…' : s.name,
      งาน: homework.filter(h => h.subjectId === s.id).length
    })), [subjects, homework])

  const pieData = useMemo(() => {
    const submitted = submissions.filter(s => s.submitted).length
    const total = submissions.length
    return [
      { name: 'ส่งแล้ว', value: submitted },
      { name: 'ยังไม่ส่ง', value: total - submitted },
    ]
  }, [submissions])

  const recent = useMemo(() =>
    [...homework]
      .sort((a,b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 7)
      .map(hw => {
        const subject = subjects.find(s => s.id === hw.subjectId)
        const subs = submissions.filter(s => s.homeworkId === hw.id)
        const notDone = subs.filter(s => !s.submitted).length
        const overdue = hw.dueDate < TODAY
        const soon = hw.dueDate <= SOON && !overdue
        return { ...hw, subject, notDone, overdue, soon }
      }), [homework, subjects, submissions])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold">Dashboard</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">ภาพรวมการบ้านทั้งหมด</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={BookOpen}     label="วิชาทั้งหมด"     value={subjects.length}         color="bg-primary-500" />
        <StatCard icon={ClipboardList} label="การบ้านทั้งหมด"  value={homework.length}          color="bg-emerald-500" />
        <StatCard icon={Clock}         label="งานใกล้ครบกำหนด" value={upcoming.length}          color="bg-amber-500" />
        <StatCard icon={UserX}         label="ยังไม่ส่งงาน"    value={totalNotSubmitted}        color="bg-red-500" />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card">
          <h2 className="font-semibold text-sm mb-3">จำนวนการบ้านแต่ละวิชา</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData} margin={{ top:0, right:0, left:-20, bottom:0 }}>
              <XAxis dataKey="name" tick={{ fontSize:11 }} />
              <YAxis tick={{ fontSize:11 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="งาน" radius={[6,6,0,0]}>
                {barData.map((_,i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="font-semibold text-sm mb-3">อัตราการส่งงานรวม</h2>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" label={({ percent }) => `${(percent*100).toFixed(0)}%`} labelLine={false}>
                <Cell fill="#10b981" />
                <Cell fill="#ef4444" />
              </Pie>
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card overflow-x-auto">
        <h2 className="font-semibold text-sm mb-3">งานที่ใกล้ครบกำหนด</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-400 border-b border-slate-100 dark:border-slate-700">
              <th className="pb-2 font-medium">วิชา</th>
              <th className="pb-2 font-medium">ชื่อการบ้าน</th>
              <th className="pb-2 font-medium">วันครบกำหนด</th>
              <th className="pb-2 font-medium text-right">ยังไม่ส่ง</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
            {recent.map(hw => (
              <tr key={hw.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                <td className="py-2.5">
                  <span className="flex items-center gap-1.5">
                    <span className="text-base">{hw.subject?.icon}</span>
                    <span className="text-slate-600 dark:text-slate-400 text-xs">{hw.subject?.name}</span>
                  </span>
                </td>
                <td className="py-2.5">
                  <Link to={`/subjects/${hw.subjectId}/homework/${hw.id}`} className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors font-medium">
                    {hw.title}
                  </Link>
                </td>
                <td className="py-2.5">
                  {hw.overdue
                    ? <span className="badge-red">⚠ {hw.dueDate}</span>
                    : hw.soon
                      ? <span className="badge-yellow">⏰ {hw.dueDate}</span>
                      : <span className="text-slate-500 dark:text-slate-400">{hw.dueDate}</span>
                  }
                </td>
                <td className="py-2.5 text-right">
                  {hw.notDone > 0
                    ? <span className="badge-red">{hw.notDone} คน</span>
                    : <span className="badge-green">✓ ครบ</span>
                  }
                </td>
              </tr>
            ))}
            {recent.length === 0 && (
              <tr><td colSpan={4} className="py-8 text-center text-slate-400 text-sm">ไม่มีการบ้าน</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
