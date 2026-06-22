import { useState, useMemo } from 'react'
import { Plus, Search, Pencil, Trash2, Users } from 'lucide-react'
import { useApp } from '../context/AppContext'
import Modal from '../components/Modal'

function MemberForm({ init, onSave, onClose, nextStudentNumber, isAdmin }) {
  const [name, setName] = useState(init?.name || '')
  const [role, setRole] = useState(init?.role || null)
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setBusy(true)
    await onSave({
      name: name.trim(),
      studentNumber: init?.studentNumber || nextStudentNumber,
      className: 'ม.3/3',
      role: role || undefined
    })
    onClose()
  }
  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <label className="block text-xs font-medium mb-1">ชื่อสมาชิก *</label>
        <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="เช่น สมชาย ใจดี" autoFocus />
      </div>
      {(init?.studentNumber || nextStudentNumber) && (
        <div className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 p-3 rounded-lg">
          เลขที่: <strong>{init?.studentNumber || nextStudentNumber}</strong> • ชั้น: <strong>ม.3/3</strong>
        </div>
      )}
      {isAdmin && (
        <div>
          <label className="block text-xs font-medium mb-2">ยศพิเศษ</label>
          <div className="space-y-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="role"
                checked={role === null}
                onChange={() => setRole(null)}
                className="w-4 h-4"
              />
              <span className="text-sm">ไม่มียศ (ใช้ระบบ Rotation ตามปกติ)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="role"
                checked={role === 'editor'}
                onChange={() => setRole('editor')}
                className="w-4 h-4"
              />
              <div>
                <span className="text-sm font-medium text-primary-600 dark:text-primary-400">📝 Editor</span>
                <p className="text-xs text-slate-500 dark:text-slate-400">แก้การบ้านได้ทุกวัน ไม่ต้องรอเลขที่</p>
              </div>
            </label>
          </div>
        </div>
      )}
      <div className="flex gap-2 justify-end pt-1">
        <button type="button" onClick={onClose} className="btn-ghost">ยกเลิก</button>
        <button type="submit" disabled={busy} className="btn-primary">{busy ? '...' : 'บันทึก'}</button>
      </div>
    </form>
  )
}

export default function Members() {
  const { members, homework, submissions, createMember, updateMember, deleteMember, isAdmin } = useApp()
  const [q,       setQ]       = useState('')
  const [modal,   setModal]   = useState(null)
  const [confirm, setConfirm] = useState(null)

  const list = useMemo(() =>
    members
      .filter(m => m.name.toLowerCase().includes(q.toLowerCase()))
      .map(m => {
        const subs = submissions.filter(s => s.memberId === m.id)
        const done = subs.filter(s => s.submitted).length
        const total = subs.length
        return { ...m, done, total, pct: total > 0 ? Math.round((done/total)*100) : 0 }
      })
      .sort((a,b) => {
        // เรียงตามเลขที่ก่อน (ถ้ามี) แล้วค่อยเรียงตามชื่อ
        if (a.studentNumber && b.studentNumber) return a.studentNumber - b.studentNumber
        if (a.studentNumber) return -1
        if (b.studentNumber) return 1
        return a.name.localeCompare(b.name, 'th')
      }),
    [members, submissions, q])

  // หาเลขที่ว่างถัดไป
  const nextStudentNumber = useMemo(() => {
    const existingNumbers = members.map(m => m.studentNumber).filter(Boolean).sort((a, b) => a - b)
    for (let i = 1; i <= existingNumbers.length + 1; i++) {
      if (!existingNumbers.includes(i)) return i
    }
    return existingNumbers.length + 1
  }, [members])

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-xl font-bold">สมาชิก</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{members.length} คน · {homework.length} การบ้าน</p>
        </div>
        <button onClick={() => setModal('add')} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> เพิ่มสมาชิก
        </button>
      </div>

      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input className="input pl-9" placeholder="ค้นหาสมาชิก..." value={q} onChange={e => setQ(e.target.value)} />
      </div>

      <div className="card divide-y divide-slate-100 dark:divide-slate-700/50 p-0 overflow-hidden">
        {list.map((m, i) => (
          <div key={m.id} className="group flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
              {m.studentNumber || m.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-medium text-sm">{m.name}</p>
                {m.studentNumber && (
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    (เลขที่ {m.studentNumber})
                  </span>
                )}
                {m.role === 'editor' && (
                  <span className="inline-flex items-center gap-1 text-xs bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 px-2 py-0.5 rounded-full">
                    📝 Editor
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <div className="h-1.5 w-24 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                  <div className="h-full rounded-full bg-emerald-500 transition-all duration-500" style={{ width: `${m.pct}%` }} />
                </div>
                <span className="text-xs text-slate-400">{m.done}/{m.total} ({m.pct}%)</span>
              </div>
            </div>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => setModal(m)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700">
                <Pencil size={14} />
              </button>
              <button onClick={() => setConfirm(m)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-red-500">
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
        {list.length === 0 && (
          <div className="py-12 text-center text-slate-400">
            <Users size={32} className="mx-auto mb-2 opacity-40" />
            <p className="text-sm">ไม่พบสมาชิก</p>
          </div>
        )}
      </div>

      {(modal === 'add' || (modal && modal.id)) && (
        <Modal title={modal === 'add' ? 'เพิ่มสมาชิก' : `แก้ไข: ${modal.name}`} onClose={() => setModal(null)} size="sm">
          <MemberForm
            init={modal !== 'add' ? modal : undefined}
            nextStudentNumber={nextStudentNumber}
            isAdmin={isAdmin}
            onSave={d => modal === 'add' ? createMember(d) : updateMember(modal.id, d)}
            onClose={() => setModal(null)}
          />
        </Modal>
      )}

      {confirm && (
        <Modal title="ยืนยันการลบ" onClose={() => setConfirm(null)} size="sm">
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">ลบสมาชิก <strong>{confirm.name}</strong>?</p>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setConfirm(null)} className="btn-ghost">ยกเลิก</button>
            <button onClick={() => { deleteMember(confirm.id); setConfirm(null) }}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-medium transition-colors">
              ลบ
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
