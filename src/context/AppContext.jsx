import { createContext, useContext, useState, useEffect } from 'react'
import { useAuth } from './AuthContext'

const Ctx = createContext()

const BASE = import.meta.env.VITE_API_URL || '/api'
const req = (url, opt) => fetch(BASE + url, opt).then(r => r.json())
const get  = (url)        => req(url)
const post = (url, body)  => req(url, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) })
const put  = (url, body)  => req(url, { method:'PUT',  headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) })
const del  = (url)        => req(url, { method:'DELETE' })

export function AppProvider({ children }) {
  const { user } = useAuth()
  const [subjects,    setSubjects]    = useState([])
  const [members,     setMembers]     = useState([])
  const [homework,    setHomework]    = useState([])
  const [submissions, setSubmissions] = useState([])
  const [config,      setConfig]      = useState(null)
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light')
  const [loading, setLoading] = useState(true)
  const [selectedProfile, setSelectedProfile] = useState(() => {
    const saved = localStorage.getItem('selectedProfile')
    return saved ? JSON.parse(saved) : null
  })

  // Determine user role: admin if email in config.adminEmails
  const isAdmin = config?.adminEmails?.includes(user?.email) || false
  const userMember = members.find(m => m.email === user?.email)

  useEffect(() => {
    Promise.all([get('/subjects'), get('/members'), get('/homework'), get('/submissions'), get('/config')])
      .then(([s, m, h, sub, cfg]) => {
        setSubjects(s); setMembers(m); setHomework(h); setSubmissions(sub); setConfig(cfg)
      })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (selectedProfile) {
      localStorage.setItem('selectedProfile', JSON.stringify(selectedProfile))
    } else {
      localStorage.removeItem('selectedProfile')
    }
  }, [selectedProfile])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme(t => t === 'light' ? 'dark' : 'light')

  // Subjects
  const createSubject = async (data) => { const s = await post('/subjects', data); setSubjects(p => [...p, s]); return s }
  const updateSubject = async (id, data) => { const s = await put(`/subjects/${id}`, data); setSubjects(p => p.map(x => x.id===id ? s : x)); return s }
  const deleteSubject = async (id) => {
    await del(`/subjects/${id}`)
    setSubjects(p => p.filter(x => x.id !== id))
    const hwIds = homework.filter(h => h.subjectId === id).map(h => h.id)
    setHomework(p => p.filter(h => h.subjectId !== id))
    setSubmissions(p => p.filter(s => !hwIds.includes(s.homeworkId)))
  }

  // Members
  const createMember = async (data) => {
    const m = await post('/members', data); setMembers(p => [...p, m])
    const subs = await get('/submissions'); setSubmissions(subs)
    return m
  }
  const updateMember = async (id, data) => { const m = await put(`/members/${id}`, data); setMembers(p => p.map(x => x.id===id ? m : x)); return m }
  const deleteMember = async (id) => { await del(`/members/${id}`); setMembers(p => p.filter(x => x.id!==id)); setSubmissions(p => p.filter(s => s.memberId!==id)) }

  // Homework
  const createHomework = async (data) => {
    const h = await post('/homework', data); setHomework(p => [...p, h])
    const subs = await get('/submissions'); setSubmissions(subs)
    return h
  }
  const updateHomework = async (id, data) => { const h = await put(`/homework/${id}`, data); setHomework(p => p.map(x => x.id===id ? h : x)); return h }
  const deleteHomework = async (id) => { await del(`/homework/${id}`); setHomework(p => p.filter(x => x.id!==id)); setSubmissions(p => p.filter(s => s.homeworkId!==id)) }

  // Submissions
  const toggleSubmission = async (homeworkId, memberId, submitted) => {
    const s = await put(`/submissions/${homeworkId}/${memberId}`, { submitted })
    setSubmissions(p => p.map(x => x.homeworkId===homeworkId && x.memberId===memberId ? s : x))
  }
  const bulkToggle = async (homeworkId, submitted) => {
    await post(`/submissions/${homeworkId}/bulk`, { submitted })
    setSubmissions(p => p.map(x => x.homeworkId===homeworkId
      ? { ...x, submitted, submittedAt: submitted ? new Date().toISOString() : null } : x))
  }

  const resetData = async () => {
    // clear all but keep structure
    await Promise.all([...subjects.map(s => del(`/subjects/${s.id}`)), ...members.map(m => del(`/members/${m.id}`))])
    setSubjects([]); setMembers([]); setHomework([]); setSubmissions([])
  }

  const updateConfig = async (newConfig) => {
    const cfg = await put('/config', newConfig)
    setConfig(cfg)
    return cfg
  }

  // Count weekdays between two dates (skip Sat/Sun)
  const countWeekdays = (startDate, endDate) => {
    let count = 0
    const current = new Date(startDate)
    const end = new Date(endDate)

    while (current <= end) {
      const day = current.getDay()
      if (day !== 0 && day !== 6) count++ // 0=Sunday, 6=Saturday
      current.setDate(current.getDate() + 1)
    }

    return count
  }

  // Permission helper: can this user edit homework today?
  const canEditHomework = () => {
    if (!user || !config || !selectedProfile) return false

    // Admin can always edit
    if (isAdmin) return true

    // Users with role="editor" can always edit (ไม่ต้องรอเลขที่)
    if (selectedProfile.role === 'editor') return true

    // Check rotation schedule
    if (!config.rotationSchedule?.enabled) return false
    if (!config.rotationSchedule?.sequence?.length) return false

    const today = new Date().toISOString().split('T')[0]
    const currentDate = new Date(today)
    const currentDay = currentDate.getDay()

    // Skip weekends
    if (currentDay === 0 || currentDay === 6) return false

    const startDate = new Date(config.rotationSchedule.startDate)
    const weekdaysPassed = countWeekdays(startDate, currentDate) - 1 // -1 because today is inclusive
    const currentIndex = weekdaysPassed % config.rotationSchedule.sequence.length
    const assignedStudentNumber = config.rotationSchedule.sequence[currentIndex]

    return selectedProfile.studentNumber === assignedStudentNumber
  }

  // Get today's assigned student number
  const getTodayAssigned = () => {
    if (!config?.rotationSchedule?.enabled) return null
    if (!config?.rotationSchedule?.sequence?.length) return null

    const today = new Date().toISOString().split('T')[0]
    const currentDate = new Date(today)
    const currentDay = currentDate.getDay()

    // Skip weekends
    if (currentDay === 0 || currentDay === 6) return null

    const startDate = new Date(config.rotationSchedule.startDate)
    const weekdaysPassed = countWeekdays(startDate, currentDate) - 1
    const currentIndex = weekdaysPassed % config.rotationSchedule.sequence.length
    return config.rotationSchedule.sequence[currentIndex]
  }

  return (
    <Ctx.Provider value={{
      subjects, members, homework, submissions, config, theme, loading,
      selectedProfile, setSelectedProfile,
      toggleTheme, createSubject, updateSubject, deleteSubject,
      createMember, updateMember, deleteMember,
      createHomework, updateHomework, deleteHomework,
      toggleSubmission, bulkToggle, resetData, updateConfig,
      isAdmin, userMember, canEditHomework, getTodayAssigned
    }}>
      {children}
    </Ctx.Provider>
  )
}

export const useApp = () => useContext(Ctx)
