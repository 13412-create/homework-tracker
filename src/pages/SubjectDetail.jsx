import { useState, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Plus, Search, Pencil, Trash2, ChevronLeft, ClipboardList } from 'lucide-react'
import { useApp } from '../context/AppContext'
import Modal from '../components/Modal'

const TODAY = new Date().toISOString().split('T')[0]
const SOON  = new Date(Date.now() + 7*24*60*60*1000).toISOString().split('T')[0]

function HwForm({ init, subjectId, onSave, onClose }) {
  const [title, setTitle] = useState(init?.title || '')
  const [desc,  setDesc]  = useState(init?.description || '')
  const [due,   setDue]   = useState(init?.dueDate || '')
  const [busy,  setBusy]  = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!title.trim() || !due) return
    setBusy(true)
    await onSave({ title: title.trim(), description: desc.trim(), dueDate: due, subjectId })
    onClose()
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <label className="block text-xs font-medium mb-1">ชื่อการบ้าน *</label>
        <input className="input" value={title} onChange={e => setTitle(e.target.value)} placeholder="เช่น แบบฝึกหัดบทที่ 1" autoFocus />
      </div>
      <div>
        <label className="block text-xs font-medium mb-1">คำอธิบาย</label>
        <textarea className="input resize-none" rows={2} value={desc} onChange={e => setDesc(e.target.value)} placeholder="รายละเอียดเพิ่มเติม..." />
      </div>
      <div>
        <label className="block text-xs font-medium mb-1">วันครบกำหนด *</label>
        <input type="date" className="input" value={due} onChange={e => setDue(e.target.value)} />
      </div>
      <div className="flex gap-2 justify-end pt-1">
        <button type="button" onClick={onClose} className="btn-ghost">ยกเลิก</button>
        <button type="submit" disabled={busy} className="btn-primary">{busy ? '...' : 'บันทึก'}</button>
      </div>
    </form>
  )
}

export default function SubjectDetail() {
  const { id } = useParams()
  const { subjects, homework, submissions, members, createHomework, updateHomework, deleteHomework, canEditHomework } = useApp()
  const [q,       setQ]       = useState('')
  const [modal,   setModal]   = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [sort,    setSort]    = useState('dueDate')

  const canEdit = canEditHomework()

  const subject = subjects.find(s => s.id === id)
  const hwList = useMemo(() => {
    let list = homework.filter(h => h.subjectId === id && h.title.toLowerCase().includes(q.toLowerCase()))
    list = [...list].sort((a,b) => sort === 'dueDate'
      ? new Date(a.dueDate) - new Date(b.dueDate)
      : a.title.localeCompare(b.title))
    return list.map(h => {
      const subs = submissions.filter(s => s.homeworkId === h.id)
      const done = subs.filter(s => s.submitted).length
      return { ...h, done, total: subs.length, overdue: h.dueDate < TODAY, soon: h.dueDate <= SOON }
    })
  }, [homework, submissions, id, q, sort])

  if (!subject) return <div className="card text-center py-12 text-slate-400">ไม่พบวิชา</div>

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 flex-wrap">
        <Link to="/subjects" className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
          <ChevronLeft size={18} />
        </Link>
        <span className="text-2xl">{subject.icon}</span>
        <div className="flex-1">
          <h1 className="text-xl font-bold">{subject.name}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{hwList.length} การบ้าน · {members.length} สมาชิก</p>
        </div>
        {canEdit && (
          <button onClick={() => setModal('add')} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> เพิ่มการบ้าน
          </button>
        )}
      </div>

      <div className="flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="ค้นหาการบ้าน..." value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <select className="input w-auto" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="dueDate">เรียงตามวันที่</option>
          <option value="title">เรียงตามชื่อ</option>
        </select>
      </div>

      <div className="space-y-3">
        {hwList.map(hw => (
          <div key={hw.id} className="card group hover:shadow-md transition-all duration-200">
            <div className="flex items-start gap-3">
              <div className="flex-1 min-w-0">
                <Link to={`/subjects/${id}/homework/${hw.id}`}
                  className="font-medium hover:text-primary-600 dark:hover:text-primary-400 transition-colors line-clamp-1">
                  {hw.title}
                </Link>
                {hw.description && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">{hw.description}</p>}
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  {hw.overdue
                    ? <span className="badge-red">⚠ หมดอายุ {hw.dueDate}</span>
                    : hw.soon
                      ? <span className="badge-yellow">⏰ {hw.dueDate}</span>
                      : <span className="text-xs text-slate-500 dark:text-slate-400">📅 {hw.dueDate}</span>
                  }
                  <span className={hw.done === hw.total && hw.total > 0 ? 'badge-green' : 'badge-red'}>
                    {hw.done}/{hw.total} ส่งแล้ว
                  </span>
                </div>
              </div>
              {canEdit && (
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <button onClick={() => setModal(hw)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => setConfirm(hw)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-red-500">
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </div>
            {hw.total > 0 && (
              <div className="mt-3 h-1.5 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                <div className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                  style={{ width: `${(hw.done/hw.total)*100}%` }} />
              </div>
            )}
          </div>
        ))}
        {hwList.length === 0 && (
          <div className="card text-center py-12 text-slate-400">
            <ClipboardList size={32} className="mx-auto mb-2 opacity-40" />
            <p className="text-sm">ไม่มีการบ้าน</p>
          </div>
        )}
      </div>

      {(modal === 'add' || (modal && modal.id)) && (
        <Modal title={modal === 'add' ? 'เพิ่มการบ้าน' : `แก้ไข: ${modal.title}`} onClose={() => setModal(null)}>
          <HwForm
            init={modal !== 'add' ? modal : undefined}
            subjectId={id}
            onSave={d => modal === 'add' ? createHomework(d) : updateHomework(modal.id, d)}
            onClose={() => setModal(null)}
          />
        </Modal>
      )}

      {confirm && (
        <Modal title="ยืนยันการลบ" onClose={() => setConfirm(null)} size="sm">
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">ลบการบ้าน <strong>{confirm.title}</strong>?</p>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setConfirm(null)} className="btn-ghost">ยกเลิก</button>
            <button onClick={() => { deleteHomework(confirm.id); setConfirm(null) }}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-medium transition-colors">
              ลบ
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
