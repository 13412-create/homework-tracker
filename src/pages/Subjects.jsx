import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Pencil, Trash2, BookOpen } from 'lucide-react'
import { useApp } from '../context/AppContext'
import Modal from '../components/Modal'

const COLORS = ['#3b82f6','#10b981','#f59e0b','#8b5cf6','#ef4444','#06b6d4','#f97316']
const ICONS  = ['📐','🔬','📖','🌐','🌏','🎨','🏃','🎵','💻','🧮']

function SubjectForm({ init, onSave, onClose }) {
  const [name,  setName]  = useState(init?.name  || '')
  const [color, setColor] = useState(init?.color || COLORS[0])
  const [icon,  setIcon]  = useState(init?.icon  || ICONS[0])
  const [busy,  setBusy]  = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setBusy(true)
    await onSave({ name: name.trim(), color, icon })
    onClose()
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="block text-xs font-medium mb-1">ชื่อวิชา</label>
        <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="เช่น คณิตศาสตร์" autoFocus />
      </div>
      <div>
        <label className="block text-xs font-medium mb-2">ไอคอน</label>
        <div className="flex flex-wrap gap-2">
          {ICONS.map(i => (
            <button key={i} type="button" onClick={() => setIcon(i)}
              className={`text-xl p-1.5 rounded-lg transition-all ${icon===i ? 'ring-2 ring-primary-500 bg-primary-50 dark:bg-primary-900/30' : 'hover:bg-slate-100 dark:hover:bg-slate-700'}`}>
              {i}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="block text-xs font-medium mb-2">สี</label>
        <div className="flex flex-wrap gap-2">
          {COLORS.map(c => (
            <button key={c} type="button" onClick={() => setColor(c)}
              className={`w-7 h-7 rounded-full transition-all ${color===c ? 'ring-2 ring-offset-2 ring-slate-400 scale-110' : 'hover:scale-105'}`}
              style={{ backgroundColor: c }} />
          ))}
        </div>
      </div>
      <div className="flex gap-2 justify-end pt-2">
        <button type="button" onClick={onClose} className="btn-ghost">ยกเลิก</button>
        <button type="submit" disabled={busy} className="btn-primary">{busy ? '...' : 'บันทึก'}</button>
      </div>
    </form>
  )
}

export default function Subjects() {
  const { subjects, homework, createSubject, updateSubject, deleteSubject, isAdmin, canEditHomework } = useApp()
  const [q,      setQ]      = useState('')
  const [modal,  setModal]  = useState(null) // null | 'add' | { subject }
  const [confirm, setConfirm] = useState(null)

  const filtered = useMemo(() =>
    subjects.filter(s => s.name.toLowerCase().includes(q.toLowerCase())),
    [subjects, q])

  const hwCount = (id) => homework.filter(h => h.subjectId === id).length

  const canManage = isAdmin || canEditHomework()

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-xl font-bold">รายวิชา</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{subjects.length} วิชา</p>
        </div>
        {canManage && (
          <button onClick={() => setModal('add')} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> เพิ่มวิชา
          </button>
        )}
      </div>

      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input className="input pl-9" placeholder="ค้นหาวิชา..." value={q} onChange={e => setQ(e.target.value)} />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(s => (
          <div key={s.id} className="card group hover:shadow-md transition-all duration-200 cursor-pointer"
            style={{ borderLeft: `4px solid ${s.color}` }}>
            <Link to={`/subjects/${s.id}`} className="flex items-center gap-3 mb-3">
              <span className="text-3xl">{s.icon}</span>
              <div>
                <p className="font-semibold leading-tight">{s.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{hwCount(s.id)} การบ้าน</p>
              </div>
            </Link>
            {canManage && (
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity justify-end">
                <button onClick={() => setModal(s)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                  <Pencil size={14} />
                </button>
                <button onClick={() => setConfirm(s)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-red-500 transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full card text-center py-12 text-slate-400">
            <BookOpen size={32} className="mx-auto mb-2 opacity-40" />
            <p className="text-sm">ไม่พบวิชา</p>
          </div>
        )}
      </div>

      {(modal === 'add' || (modal && modal.id)) && (
        <Modal title={modal === 'add' ? 'เพิ่มวิชาใหม่' : `แก้ไข: ${modal.name}`} onClose={() => setModal(null)}>
          <SubjectForm
            init={modal !== 'add' ? modal : undefined}
            onSave={d => modal === 'add' ? createSubject(d) : updateSubject(modal.id, d)}
            onClose={() => setModal(null)}
          />
        </Modal>
      )}

      {confirm && (
        <Modal title="ยืนยันการลบ" onClose={() => setConfirm(null)} size="sm">
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">ลบวิชา <strong>{confirm.name}</strong> และการบ้านทั้งหมดในวิชานี้?</p>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setConfirm(null)} className="btn-ghost">ยกเลิก</button>
            <button onClick={() => { deleteSubject(confirm.id); setConfirm(null) }}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-medium transition-colors">
              ลบ
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
