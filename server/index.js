import express from 'express'
import cors from 'cors'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { v4 as uuidv4 } from 'uuid'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA = path.join(__dirname, 'data')

const app = express()
app.use(cors())
app.use(express.json())

const read  = (f) => JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8'))
const write = (f, d) => fs.writeFileSync(path.join(DATA, f), JSON.stringify(d, null, 2))

// ── Subjects ──────────────────────────────────────────────
app.get('/api/subjects', (_, res) => res.json(read('subjects.json')))

app.post('/api/subjects', (req, res) => {
  const subjects = read('subjects.json')
  const subject = { id: uuidv4(), createdAt: new Date().toISOString(), ...req.body }
  subjects.push(subject)
  write('subjects.json', subjects)
  res.json(subject)
})

app.put('/api/subjects/:id', (req, res) => {
  const subjects = read('subjects.json')
  const i = subjects.findIndex(s => s.id === req.params.id)
  if (i === -1) return res.status(404).json({ error: 'Not found' })
  subjects[i] = { ...subjects[i], ...req.body }
  write('subjects.json', subjects)
  res.json(subjects[i])
})

app.delete('/api/subjects/:id', (req, res) => {
  const id = req.params.id
  write('subjects.json', read('subjects.json').filter(s => s.id !== id))
  const hw = read('homework.json').filter(h => h.subjectId !== id)
  const hwIds = new Set(hw.map(h => h.id))
  write('homework.json', hw)
  write('submissions.json', read('submissions.json').filter(s => hwIds.has(s.homeworkId)))
  res.json({ ok: true })
})

// ── Members ───────────────────────────────────────────────
app.get('/api/members', (_, res) => res.json(read('members.json')))

app.post('/api/members', (req, res) => {
  const members = read('members.json')
  const member = { id: uuidv4(), createdAt: new Date().toISOString(), ...req.body }
  members.push(member)
  write('members.json', members)
  // add not-submitted entries for all existing homework
  const submissions = read('submissions.json')
  read('homework.json').forEach(hw => {
    if (!submissions.find(s => s.homeworkId === hw.id && s.memberId === member.id))
      submissions.push({ homeworkId: hw.id, memberId: member.id, submitted: false, submittedAt: null })
  })
  write('submissions.json', submissions)
  res.json(member)
})

app.put('/api/members/:id', (req, res) => {
  const members = read('members.json')
  const i = members.findIndex(m => m.id === req.params.id)
  if (i === -1) return res.status(404).json({ error: 'Not found' })
  members[i] = { ...members[i], ...req.body }
  write('members.json', members)
  res.json(members[i])
})

app.delete('/api/members/:id', (req, res) => {
  const id = req.params.id
  write('members.json', read('members.json').filter(m => m.id !== id))
  write('submissions.json', read('submissions.json').filter(s => s.memberId !== id))
  res.json({ ok: true })
})

// ── Homework ───────────────────────────────────────────────
app.get('/api/homework', (req, res) => {
  let hw = read('homework.json')
  if (req.query.subjectId) hw = hw.filter(h => h.subjectId === req.query.subjectId)
  res.json(hw)
})

app.post('/api/homework', (req, res) => {
  const homework = read('homework.json')
  const hw = { id: uuidv4(), createdAt: new Date().toISOString(), ...req.body }
  homework.push(hw)
  write('homework.json', homework)
  // create submission entries for all members
  const submissions = read('submissions.json')
  read('members.json').forEach(m => {
    submissions.push({ homeworkId: hw.id, memberId: m.id, submitted: false, submittedAt: null })
  })
  write('submissions.json', submissions)
  res.json(hw)
})

app.put('/api/homework/:id', (req, res) => {
  const homework = read('homework.json')
  const i = homework.findIndex(h => h.id === req.params.id)
  if (i === -1) return res.status(404).json({ error: 'Not found' })
  homework[i] = { ...homework[i], ...req.body }
  write('homework.json', homework)
  res.json(homework[i])
})

app.delete('/api/homework/:id', (req, res) => {
  const id = req.params.id
  write('homework.json', read('homework.json').filter(h => h.id !== id))
  write('submissions.json', read('submissions.json').filter(s => s.homeworkId !== id))
  res.json({ ok: true })
})

// ── Config ─────────────────────────────────────────────────
app.get('/api/config', (_, res) => res.json(read('config.json')))

app.put('/api/config', (req, res) => {
  write('config.json', req.body)
  res.json(req.body)
})

// ── Submissions ────────────────────────────────────────────
app.get('/api/submissions', (req, res) => {
  let subs = read('submissions.json')
  if (req.query.homeworkId) subs = subs.filter(s => s.homeworkId === req.query.homeworkId)
  if (req.query.memberId)   subs = subs.filter(s => s.memberId   === req.query.memberId)
  res.json(subs)
})

app.put('/api/submissions/:homeworkId/:memberId', (req, res) => {
  const { homeworkId, memberId } = req.params
  const subs = read('submissions.json')
  const i = subs.findIndex(s => s.homeworkId === homeworkId && s.memberId === memberId)
  if (i === -1) return res.status(404).json({ error: 'Not found' })
  subs[i] = { ...subs[i], ...req.body, submittedAt: req.body.submitted ? new Date().toISOString() : null }
  write('submissions.json', subs)
  res.json(subs[i])
})

// bulk toggle all for a homework
app.post('/api/submissions/:homeworkId/bulk', (req, res) => {
  const { homeworkId } = req.params
  const { submitted } = req.body
  const subs = read('submissions.json')
  subs.forEach((s, i) => {
    if (s.homeworkId === homeworkId)
      subs[i] = { ...s, submitted, submittedAt: submitted ? new Date().toISOString() : null }
  })
  write('submissions.json', subs)
  res.json({ ok: true })
})

app.listen(3001, () => console.log('🚀 Server running on http://localhost:3001'))
