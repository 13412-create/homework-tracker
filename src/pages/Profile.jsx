import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useApp } from '../context/AppContext'
import { Camera, Save, X } from 'lucide-react'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { storage } from '../firebase'

export default function Profile() {
  const { user } = useAuth()
  const { currentMember, updateMember } = useApp()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(currentMember?.name || '')
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)

  if (!currentMember) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="glass rounded-2xl p-8 text-center">
          <p className="text-slate-500 dark:text-slate-400">
            ไม่พบข้อมูลสมาชิก กรุณาติดต่อผู้ดูแลระบบ
          </p>
        </div>
      </div>
    )
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setUploading(true)
      const storageRef = ref(storage, `profiles/${currentMember.id}-${Date.now()}`)
      await uploadBytes(storageRef, file)
      const url = await getDownloadURL(storageRef)
      await updateMember(currentMember.id, { photoURL: url })
    } catch (error) {
      console.error('Upload error:', error)
      alert('เกิดข้อผิดพลาดในการอัปโหลดรูป')
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async () => {
    if (!name.trim()) return
    try {
      setSaving(true)
      await updateMember(currentMember.id, { name: name.trim() })
      setEditing(false)
    } catch (error) {
      console.error('Save error:', error)
      alert('เกิดข้อผิดพลาดในการบันทึก')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-6">โปรไฟล์</h1>

      <div className="glass rounded-2xl p-8 space-y-6">
        {/* Profile Photo */}
        <div className="flex flex-col items-center">
          <div className="relative group">
            {currentMember.photoURL || user.photoURL ? (
              <img
                src={currentMember.photoURL || user.photoURL}
                alt="Profile"
                className="w-32 h-32 rounded-full object-cover border-4 border-white dark:border-slate-700 shadow-lg"
              />
            ) : (
              <div className="w-32 h-32 rounded-full bg-primary-600 flex items-center justify-center text-white text-4xl font-bold shadow-lg">
                {currentMember.name.charAt(0)}
              </div>
            )}
            <label className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
              <Camera className="text-white" size={24} />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
                disabled={uploading}
              />
            </label>
          </div>
          {uploading && (
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">กำลังอัปโหลด...</p>
          )}
        </div>

        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            ชื่อ-สกุล
          </label>
          {editing ? (
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-primary-500 outline-none"
              autoFocus
            />
          ) : (
            <p className="text-slate-800 dark:text-slate-100 text-lg">{currentMember.name}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            อีเมล
          </label>
          <p className="text-slate-600 dark:text-slate-400">{user.email}</p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          {editing ? (
            <>
              <button
                onClick={handleSave}
                disabled={saving || !name.trim()}
                className="flex-1 flex items-center justify-center gap-2 bg-primary-600 text-white rounded-xl px-4 py-2.5 font-medium hover:bg-primary-700 transition-colors disabled:opacity-50"
              >
                <Save size={18} />
                บันทึก
              </button>
              <button
                onClick={() => { setEditing(false); setName(currentMember.name) }}
                disabled={saving}
                className="flex items-center justify-center gap-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl px-4 py-2.5 font-medium hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
              >
                <X size={18} />
                ยกเลิก
              </button>
            </>
          ) : (
            <button
              onClick={() => setEditing(true)}
              className="flex-1 bg-primary-600 text-white rounded-xl px-4 py-2.5 font-medium hover:bg-primary-700 transition-colors"
            >
              แก้ไขข้อมูล
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
