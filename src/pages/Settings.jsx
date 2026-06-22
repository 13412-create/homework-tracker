import { useState } from 'react'
import { Moon, Sun, Trash2, Globe } from 'lucide-react'
import { useApp } from '../context/AppContext'
import Modal from '../components/Modal'

export default function Settings() {
  const { theme, toggleTheme, resetData, members, subjects, homework, submissions } = useApp()
  const [confirmReset, setConfirmReset] = useState(false)
  const [resetting, setResetting] = useState(false)

  const handleReset = async () => {
    setResetting(true)
    await resetData()
    setResetting(false)
    setConfirmReset(false)
  }

  const sections = [
    {
      title: 'ธีม',
      items: [{
        label: 'โหมดสีเข้ม / สว่าง',
        desc: `ปัจจุบัน: ${theme === 'dark' ? 'มืด 🌙' : 'สว่าง ☀️'}`,
        action: (
          <button onClick={toggleTheme}
            className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${theme === 'dark' ? 'bg-primary-600' : 'bg-slate-200 dark:bg-slate-600'}`}>
            <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${theme === 'dark' ? 'translate-x-6' : ''} flex items-center justify-center text-[10px]`}>
              {theme === 'dark' ? '🌙' : '☀️'}
            </span>
          </button>
        )
      }]
    },
    {
      title: 'ข้อมูล',
      items: [
        { label: 'วิชาทั้งหมด',   desc: `${subjects.length} วิชา`,    icon: '📚' },
        { label: 'สมาชิกทั้งหมด', desc: `${members.length} คน`,       icon: '👥' },
        { label: 'การบ้านทั้งหมด', desc: `${homework.length} ชิ้น`,   icon: '📝' },
        { label: 'บันทึกการส่ง',   desc: `${submissions.length} รายการ`, icon: '✅' },
      ]
    },
    {
      title: 'ระบบ',
      items: [{
        label: 'รีเซ็ตข้อมูลทั้งหมด',
        desc: 'ลบวิชา สมาชิก และการบ้านทั้งหมด ไม่สามารถย้อนกลับได้',
        danger: true,
        action: (
          <button onClick={() => setConfirmReset(true)}
            className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-medium transition-colors">
            <Trash2 size={14} /> รีเซ็ต
          </button>
        )
      }]
    }
  ]

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-xl font-bold">ตั้งค่า</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">จัดการการตั้งค่าระบบ</p>
      </div>

      {sections.map(sec => (
        <div key={sec.title} className="card space-y-1">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">{sec.title}</h2>
          {sec.items.map(item => (
            <div key={item.label} className={`flex items-center justify-between py-3 px-1 rounded-xl ${item.danger ? '' : ''}`}>
              <div className="flex items-center gap-3">
                {item.icon && <span className="text-xl w-8 text-center">{item.icon}</span>}
                <div>
                  <p className={`text-sm font-medium ${item.danger ? 'text-red-600 dark:text-red-400' : ''}`}>{item.label}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
                </div>
              </div>
              {item.action}
            </div>
          ))}
        </div>
      ))}

      <div className="card text-xs text-slate-400 space-y-1">
        <p className="font-semibold text-slate-500 dark:text-slate-300">Homework Tracker v1.0.0</p>
        <p>พัฒนาด้วย React + Vite + Tailwind CSS + Node.js</p>
        <p>ข้อมูลเก็บในไฟล์ JSON บน server</p>
      </div>

      {confirmReset && (
        <Modal title="⚠️ ยืนยันการรีเซ็ต" onClose={() => setConfirmReset(false)} size="sm">
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
            การรีเซ็ตจะลบข้อมูลทั้งหมด ได้แก่:
          </p>
          <ul className="text-sm text-slate-500 dark:text-slate-400 list-disc ml-5 mb-4 space-y-0.5">
            <li>วิชา {subjects.length} วิชา</li>
            <li>สมาชิก {members.length} คน</li>
            <li>การบ้าน {homework.length} ชิ้น</li>
          </ul>
          <p className="text-sm font-semibold text-red-600 dark:text-red-400 mb-4">ไม่สามารถย้อนกลับได้!</p>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setConfirmReset(false)} className="btn-ghost">ยกเลิก</button>
            <button onClick={handleReset} disabled={resetting}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-medium transition-colors">
              {resetting ? 'กำลังลบ...' : 'ยืนยันรีเซ็ต'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
