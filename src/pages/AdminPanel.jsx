import { useState, useEffect } from 'react'
import { Shield, Users, Calendar, Save, PlayCircle } from 'lucide-react'
import { useApp } from '../context/AppContext'
import Toast from '../components/Toast'

export default function AdminPanel() {
  const { config, updateConfig, isAdmin, members, getTodayAssigned } = useApp()
  const [adminEmails, setAdminEmails] = useState('')
  const [enabled, setEnabled] = useState(true)
  const [startNumber, setStartNumber] = useState(null)
  const [startDate, setStartDate] = useState('')
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (config) {
      setAdminEmails(config.adminEmails?.join(', ') || '')
      setEnabled(config.rotationSchedule?.enabled || false)
      // เอาเลขแรกจาก sequence
      setStartNumber(config.rotationSchedule?.sequence?.[0] || null)
      setStartDate(config.rotationSchedule?.startDate || '')
    }
  }, [config])

  if (!isAdmin) {
    return (
      <div className="text-center py-12">
        <Shield size={48} className="mx-auto mb-4 text-slate-300 dark:text-slate-600" />
        <p className="text-slate-500 dark:text-slate-400">คุณไม่มีสิทธิ์เข้าถึงหน้านี้</p>
      </div>
    )
  }

  const handleQuickStart = () => {
    const firstMember = membersWithNumber[0]
    if (!firstMember) return
    setStartNumber(firstMember.studentNumber)
    setStartDate(new Date().toISOString().split('T')[0])
    setEnabled(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (enabled && !startNumber) {
      setToast({ type: 'error', message: 'กรุณาเลือกเลขที่เริ่มต้น' })
      return
    }
    if (enabled && !startDate) {
      setToast({ type: 'error', message: 'กรุณาระบุวันเริ่มต้น' })
      return
    }
    setBusy(true)
    try {
      // สร้าง sequence เต็มจากเลขที่เริ่มต้น
      const allNumbers = membersWithNumber.map(m => m.studentNumber).sort((a, b) => a - b)
      const startIndex = allNumbers.indexOf(startNumber)
      const sequence = startIndex >= 0
        ? [...allNumbers.slice(startIndex), ...allNumbers.slice(0, startIndex)]
        : allNumbers

      const newConfig = {
        adminEmails: adminEmails.split(',').map(e => e.trim()).filter(Boolean),
        rotationSchedule: {
          enabled,
          sequence,
          startDate,
          currentIndex: 0
        }
      }
      await updateConfig(newConfig)
      setToast({ type: 'success', message: '✅ บันทึกการตั้งค่าเรียบร้อย' })
    } catch (err) {
      setToast({ type: 'error', message: `❌ เกิดข้อผิดพลาด: ${err.message}` })
    } finally {
      setBusy(false)
    }
  }

  const membersWithNumber = members.filter(m => m.studentNumber).sort((a, b) => a.studentNumber - b.studentNumber)
  const todayAssigned = getTodayAssigned()

  // สร้าง preview sequence
  const allNumbers = membersWithNumber.map(m => m.studentNumber).sort((a, b) => a - b)
  const startIndex = startNumber ? allNumbers.indexOf(startNumber) : -1
  const previewSequence = startIndex >= 0
    ? [...allNumbers.slice(startIndex), ...allNumbers.slice(0, startIndex)]
    : allNumbers

  return (
    <div className="space-y-6">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Shield size={24} className="text-amber-500" />
          Admin Panel
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">จัดการระบบและสิทธิ์การใช้งาน</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Admin Emails */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Users size={18} className="text-primary-600 dark:text-primary-400" />
            <h2 className="font-semibold text-sm">Admin Emails</h2>
          </div>
          <div>
            <label className="block text-xs font-medium mb-2 text-slate-600 dark:text-slate-400">
              อีเมล Admin (คั่นด้วย comma)
            </label>
            <input
              className="input"
              value={adminEmails}
              onChange={e => setAdminEmails(e.target.value)}
              placeholder="admin@example.com, another@example.com"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Admin สามารถแก้ไขการบ้านได้ทุกวัน และเข้าถึง Admin Panel
            </p>
          </div>
        </div>

        {/* Rotation Schedule */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar size={18} className="text-emerald-600 dark:text-emerald-400" />
              <h2 className="font-semibold text-sm">Rotation Schedule</h2>
            </div>
            {enabled && todayAssigned && (
              <div className="flex items-center gap-2 text-xs bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-3 py-1 rounded-full">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                วันนี้: เลขที่ {todayAssigned}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="enabled"
                checked={enabled}
                onChange={e => setEnabled(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 dark:border-slate-600"
              />
              <label htmlFor="enabled" className="text-sm font-medium cursor-pointer">
                เปิดใช้งานระบบ Rotation (นับแค่วันจันทร์-ศุกร์)
              </label>
            </div>

            {enabled && (
              <>
                {/* Quick Start Button */}
                {!startNumber && (
                  <div className="bg-gradient-to-r from-emerald-50 to-blue-50 dark:from-emerald-900/20 dark:to-blue-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4">
                    <div className="flex items-start gap-3">
                      <PlayCircle size={20} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mb-1">เริ่มต้นอย่างรวดเร็ว</p>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">
                          เริ่มจากเลขที่ 1 และวนครบทุกคนตามลำดับ (เริ่มนับจากวันนี้)
                        </p>
                        <button
                          type="button"
                          onClick={handleQuickStart}
                          className="btn-primary text-xs py-1.5 px-4"
                        >
                          <PlayCircle size={14} />
                          เริ่มเลย
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Member Selection */}
                <div>
                  <label className="block text-xs font-medium mb-3 text-slate-600 dark:text-slate-400">
                    เลือกเลขที่เริ่มต้น (ระบบจะวนครบทุกคนอัตโนมัติ)
                  </label>

                  <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 gap-2">
                    {membersWithNumber.map(member => {
                      const isSelected = startNumber === member.studentNumber
                      return (
                        <button
                          key={member.id}
                          type="button"
                          onClick={() => setStartNumber(member.studentNumber)}
                          className={`aspect-square rounded-xl flex flex-col items-center justify-center gap-1 transition-all ${
                            isSelected
                              ? 'bg-primary-600 text-white shadow-lg scale-105'
                              : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <span className="text-lg font-bold">{member.studentNumber}</span>
                          <span className="text-[9px] leading-none opacity-75 truncate w-full px-1 text-center">
                            {member.name.split(' ')[0]}
                          </span>
                        </button>
                      )
                    })}
                  </div>

                  {membersWithNumber.length === 0 && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-6 bg-slate-50 dark:bg-slate-800 rounded-xl">
                      ไม่มีสมาชิกที่มีเลขที่ในระบบ<br />
                      กรุณาเพิ่มสมาชิกในหน้า "สมาชิก" ก่อน
                    </p>
                  )}
                </div>

                {/* Preview Sequence */}
                {startNumber && previewSequence.length > 0 && (
                  <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4">
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-3">ลำดับการหมุนเวียน:</p>
                    <div className="flex flex-wrap gap-2">
                      {previewSequence.map((num, idx) => (
                        <div key={num} className="flex items-center gap-1">
                          <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold ${
                            idx === 0
                              ? 'bg-emerald-600 text-white ring-2 ring-emerald-300 dark:ring-emerald-700'
                              : 'bg-primary-600 text-white'
                          }`}>
                            {num}
                          </span>
                          {idx < previewSequence.length - 1 && (
                            <span className="text-slate-400 dark:text-slate-500 text-xs">→</span>
                          )}
                        </div>
                      ))}
                      <span className="text-slate-400 dark:text-slate-500 text-xs self-center">🔄 วนกลับเลขที่ {previewSequence[0]}</span>
                    </div>
                  </div>
                )}

                {/* Start Date */}
                <div>
                  <label className="block text-xs font-medium mb-2 text-slate-600 dark:text-slate-400">
                    วันเริ่มต้น
                  </label>
                  <input
                    type="date"
                    className="input"
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                  />
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    วันแรกของการนับ rotation • วันนี้: {new Date().toISOString().split('T')[0]}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={busy}
            className="btn-primary flex items-center gap-2"
          >
            <Save size={16} />
            {busy ? 'กำลังบันทึก...' : 'บันทึกการตั้งค่า'}
          </button>
        </div>
      </form>
    </div>
  )
}
