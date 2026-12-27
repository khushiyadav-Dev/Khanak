/**
 * In-browser demo backend for the public GitHub Pages build.
 * Same function names as the real API client, but everything lives in localStorage.
 * Audio is analysed locally with a simple spectral-centroid heuristic so the
 * demo still responds to a real tap recording.
 */

const KEY = 'khanak_demo_v1'
const TOKEN_KEY = 'khanak_token'

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
const nowIso = () => new Date().toISOString()

function placeholderPhoto(label) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#1d2a24"/><stop offset="1" stop-color="#0e1512"/></linearGradient></defs>
  <rect width="640" height="420" fill="url(#g)"/>
  <path d="M40 300 Q 180 180 320 300 T 600 300" fill="none" stroke="#e8b04b" stroke-width="3" opacity=".55"/>
  <path d="M40 330 Q 180 210 320 330 T 600 330" fill="none" stroke="#58c2a0" stroke-width="2" opacity=".35"/>
  <text x="50%" y="88%" text-anchor="middle" fill="#9aa7a0" font-family="monospace" font-size="18">${label}</text>
</svg>`
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg)
}

function seed() {
  const t = (d) => new Date(Date.now() - d * 86400000).toISOString()
  const users = [
    { id: 'u-citizen', name: 'Asha Verma', email: 'citizen@demo.dev', password: 'demo1234', role: 'citizen', is_verified: false, created_at: t(12) },
    { id: 'u-eng', name: 'Er. Ravi Singh', email: 'engineer@demo.dev', password: 'demo1234', role: 'engineer', is_verified: true, created_at: t(11) },
    { id: 'u-eng2', name: 'Er. Neha Gupta', email: 'neha@demo.dev', password: 'demo1234', role: 'engineer', is_verified: false, created_at: t(3) },
    { id: 'u-admin', name: 'Khushi Yadav', email: 'admin@demo.dev', password: 'demo1234', role: 'admin', is_verified: true, created_at: t(30) },
  ]

  const profiles = {
    'u-eng': {
      user_id: 'u-eng', degree: 'B.Tech', branch: 'Civil Engineering', college: 'MG Institute of Management & Technology',
      grad_year: 2023, certificate_url: placeholderPhoto('degree certificate'), iei_no: 'IEI-2023-4412',
      linkedin: 'https://linkedin.com/in/demo-engineer', status: 'approved', reject_reason: null, created_at: t(11),
    },
    'u-eng2': {
      user_id: 'u-eng2', degree: 'B.Tech', branch: 'Civil Engineering', college: 'Lucknow University',
      grad_year: 2025, certificate_url: placeholderPhoto('degree certificate'), iei_no: '',
      linkedin: 'https://linkedin.com/in/neha', status: 'pending', reject_reason: null, created_at: t(3),
    },
  }

  const bridge = (id, name, city, area, lat, lng, material = 'concrete') =>
    ({ id, name, city, area, lat, lng, material })

  const reports = [
    {
      id: 'r-1042', code: 'K-1042', material: 'concrete',
      problem_text: 'Pillar pe crack hai, 2 saal se badh raha hai. Neeche se hollow sound aa raha hai.',
      ai_verdict: 'Danger', ai_confidence: 0.91, final_verdict: null, status: 'under_review',
      created_at: t(1), updated_at: t(1),
      bridge: bridge('b-1', 'Naya Pul', 'Lucknow', 'Gomti Nagar', 26.8535, 81.0),
      user_id: 'u-citizen',
      photos: [
        { id: uid(), url: placeholderPhoto('Crack close-up'), caption: 'Crack near pillar', sort_order: 0 },
        { id: uid(), url: placeholderPhoto('Underside'), caption: 'Underside of the deck', sort_order: 1 },
        { id: uid(), url: placeholderPhoto('Pillar'), caption: 'Pillar base', sort_order: 2 },
      ],
      audio: [
        { id: uid(), url: null, verdict: 'Danger', confidence: 0.91, duration: 2 },
        { id: uid(), url: null, verdict: 'Danger', confidence: 0.87, duration: 2 },
        { id: uid(), url: null, verdict: 'Warning', confidence: 0.62, duration: 2 },
      ],
      reviews: [],
      history: [
        { id: uid(), old_status: null, new_status: 'ai_screened', note: 'Report created', created_at: t(1) },
        { id: uid(), old_status: 'ai_screened', new_status: 'under_review', note: 'Engineer picked it up', created_at: t(1) },
      ],
    },
    {
      id: 'r-1041', code: 'K-1041', material: 'concrete',
      problem_text: 'Railing weak lag rahi hai, surface pe chhoti cracks hain.',
      ai_verdict: 'Warning', ai_confidence: 0.74, final_verdict: 'Warning', status: 'verified',
      created_at: t(4), updated_at: t(3),
      bridge: bridge('b-2', 'Kukrail Bridge', 'Lucknow', 'Kukrail', 26.8821, 80.9705),
      user_id: 'u-citizen',
      photos: [
        { id: uid(), url: placeholderPhoto('Railing'), caption: 'Railing', sort_order: 0 },
        { id: uid(), url: placeholderPhoto('Surface crack'), caption: 'Surface crack', sort_order: 1 },
      ],
      audio: [{ id: uid(), url: null, verdict: 'Warning', confidence: 0.74, duration: 2 }],
      reviews: [
        { id: uid(), engineer_id: 'u-eng', agrees_with_ai: true, severity: 'medium', comment: 'Surface crack is real, but structure looks fine. Needs monitoring.', recommended_action: 'Re-check after monsoon', created_at: t(3) },
      ],
      history: [
        { id: uid(), old_status: null, new_status: 'ai_screened', note: 'Report created', created_at: t(4) },
        { id: uid(), old_status: 'ai_screened', new_status: 'verified', note: 'Engineer review (medium)', created_at: t(3) },
      ],
    },
    {
      id: 'r-1040', code: 'K-1040', material: 'concrete',
      problem_text: 'Koi problem nahi dikhi, sirf test karna tha.',
      ai_verdict: 'Normal', ai_confidence: 0.95, final_verdict: 'Normal', status: 'closed',
      created_at: t(8), updated_at: t(7),
      bridge: bridge('b-3', 'Hazratganj Overbridge', 'Lucknow', 'Hazratganj', 26.8495, 80.9462),
      user_id: 'u-citizen',
      photos: [{ id: uid(), url: placeholderPhoto('Overbridge'), caption: 'Overbridge', sort_order: 0 }],
      audio: [{ id: uid(), url: null, verdict: 'Normal', confidence: 0.95, duration: 2 }],
      reviews: [
        { id: uid(), engineer_id: 'u-eng', agrees_with_ai: true, severity: 'low', comment: 'Sound is solid. No action needed.', recommended_action: 'None', created_at: t(7) },
      ],
      history: [
        { id: uid(), old_status: null, new_status: 'ai_screened', note: 'Report created', created_at: t(8) },
        { id: uid(), old_status: 'ai_screened', new_status: 'verified', note: 'Engineer review (low)', created_at: t(7) },
        { id: uid(), old_status: 'verified', new_status: 'closed', note: 'Closed', created_at: t(7) },
      ],
    },
    {
      id: 'r-1039', code: 'K-1039', material: 'iron',
      problem_text: 'Iron bridge pe rust dikh raha hai. Tap pe dull sound aayi.',
      ai_verdict: 'Warning', ai_confidence: 0.68, final_verdict: null, status: 'ai_screened',
      created_at: t(2), updated_at: t(2),
      bridge: bridge('b-4', 'Chinhat Iron Bridge', 'Lucknow', 'Chinhat', 26.8932, 81.0682, 'iron'),
      user_id: 'u-citizen',
      photos: [{ id: uid(), url: placeholderPhoto('Rust on iron'), caption: 'Rust on the girder', sort_order: 0 }],
      audio: [{ id: uid(), url: null, verdict: 'Warning', confidence: 0.68, duration: 2 }],
      reviews: [],
      history: [{ id: uid(), old_status: null, new_status: 'ai_screened', note: 'Report created', created_at: t(2) }],
    },
  ]

  return { users, profiles, reports, seq: 1042, reviews: [] }
}

function load() {
  const raw = localStorage.getItem(KEY)
  if (!raw) {
    const s = seed()
    localStorage.setItem(KEY, JSON.stringify(s))
    return s
  }
  try {
    return JSON.parse(raw)
  } catch {
    const s = seed()
    localStorage.setItem(KEY, JSON.stringify(s))
    return s
  }
}

function save(db) {
  localStorage.setItem(KEY, JSON.stringify(db))
}

const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, is_verified: u.is_verified, created_at: u.created_at })

function currentUser() {
  const token = localStorage.getItem(TOKEN_KEY)
  if (!token) return null
  const db = load()
  return db.users.find((u) => `demo-token-${u.id}` === token) || null
}

function requireUser() {
  const u = currentUser()
  if (!u) throw new Error('Login required')
  return u
}

/* ---------- auth ---------- */
export async function signup({ name, email, password, role = 'citizen' }) {
  const db = load()
  if (db.users.some((u) => u.email === email.toLowerCase())) throw new Error('Email already registered')
  const user = { id: 'u-' + uid(), name, email: email.toLowerCase(), password, role, is_verified: false, created_at: nowIso() }
  db.users.push(user)
  if (role === 'engineer') {
    db.profiles[user.id] = { user_id: user.id, degree: '', branch: '', college: '', grad_year: 0, certificate_url: null, iei_no: '', linkedin: '', status: 'pending', reject_reason: null, created_at: nowIso() }
  }
  save(db)
  localStorage.setItem(TOKEN_KEY, `demo-token-${user.id}`)
  return { access_token: `demo-token-${user.id}`, token_type: 'bearer', user: publicUser(user) }
}

export async function login({ email, password }) {
  const db = load()
  const user = db.users.find((u) => u.email === email.toLowerCase() && u.password === password)
  if (!user) throw new Error('Email or password is wrong')
  localStorage.setItem(TOKEN_KEY, `demo-token-${user.id}`)
  return { access_token: `demo-token-${user.id}`, token_type: 'bearer', user: publicUser(user) }
}

export async function me() {
  const u = requireUser()
  return publicUser(u)
}

/* ---------- reports ---------- */
function hydrate(db, r) {
  return {
    ...r,
    user: publicUser(db.users.find((u) => u.id === r.user_id) || db.users[0]),
    photos: r.photos || [],
    audio: r.audio || [],
    reviews: r.reviews || [],
    history: r.history || [],
  }
}

export async function listReports({ status, material, area } = {}) {
  const db = load()
  let rows = db.reports.slice().sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
  if (status) rows = rows.filter((r) => r.status === status)
  if (material) rows = rows.filter((r) => r.material === material)
  if (area) rows = rows.filter((r) => r.bridge.area.toLowerCase().includes(area.toLowerCase()))
  return rows.map((r) => ({ ...hydrate(db, r), photo_count: (r.photos || []).length }))
}

export async function getReport(id) {
  const db = load()
  const r = db.reports.find((x) => x.id === id || x.code === id)
  if (!r) throw new Error('Report not found')
  return hydrate(db, r)
}

export async function createReport(payload) {
  const user = requireUser()
  const db = load()
  db.seq += 1
  const code = `K-${db.seq}`
  const id = 'r-' + uid()

  let ai_verdict = null
  let ai_confidence = null
  if (payload.audio?.length) {
    const counts = {}
    payload.audio.forEach((a) => { counts[a.verdict] = (counts[a.verdict] || 0) + 1 })
    ai_verdict = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0]
    ai_confidence = +(payload.audio.reduce((s, a) => s + a.confidence, 0) / payload.audio.length).toFixed(3)
  }

  const report = {
    id, code, material: payload.material,
    problem_text: payload.problem_text || '',
    ai_verdict, ai_confidence,
    final_verdict: null,
    status: ai_verdict ? 'ai_screened' : 'submitted',
    created_at: nowIso(), updated_at: nowIso(),
    bridge: {
      id: 'b-' + uid(), name: payload.bridge_name, city: payload.city, area: payload.area,
      lat: payload.lat ?? null, lng: payload.lng ?? null, material: payload.material,
    },
    user_id: user.id,
    photos: (payload.photos || []).map((p, i) => ({ id: uid(), url: p.url, caption: p.caption || '', sort_order: i })),
    audio: (payload.audio || []).map((a) => ({ id: uid(), url: null, verdict: a.verdict, confidence: a.confidence, duration: a.duration || 2 })),
    reviews: [],
    history: [{ id: uid(), old_status: null, new_status: ai_verdict ? 'ai_screened' : 'submitted', note: 'Report created', created_at: nowIso() }],
  }

  db.reports.unshift(report)
  save(db)
  return hydrate(db, report)
}

export async function addPhoto(id, payload) {
  const db = load()
  const r = db.reports.find((x) => x.id === id)
  if (!r) throw new Error('Report not found')
  if ((r.photos || []).length >= 6) throw new Error('Maximum 6 photos per report')
  r.photos = r.photos || []
  r.photos.push({ id: uid(), url: payload.url, caption: payload.caption || '', sort_order: r.photos.length })
  save(db)
  return hydrate(db, r)
}

export async function changeStatus(id, { status, note }) {
  const user = requireUser()
  const db = load()
  const r = db.reports.find((x) => x.id === id)
  if (!r) throw new Error('Report not found')
  const old = r.status
  r.status = status
  r.updated_at = nowIso()
  r.history.push({ id: uid(), old_status: old, new_status: status, note: note || '', created_at: nowIso() })
  save(db)
  return hydrate(db, r)
}

export async function addReview(id, payload) {
  const user = requireUser()
  if (user.role !== 'engineer' || !user.is_verified) throw new Error('Only verified engineers can review')
  const db = load()
  const r = db.reports.find((x) => x.id === id)
  if (!r) throw new Error('Report not found')
  if ((r.reviews || []).some((x) => x.engineer_id === user.id)) throw new Error('You already reviewed this report')

  r.reviews = r.reviews || []
  r.reviews.push({
    id: uid(), engineer_id: user.id, agrees_with_ai: payload.agrees_with_ai,
    severity: payload.severity, comment: payload.comment,
    recommended_action: payload.recommended_action || '', created_at: nowIso(),
  })
  const old = r.status
  r.final_verdict = payload.agrees_with_ai ? r.ai_verdict : 'Disputed'
  r.status = payload.agrees_with_ai ? 'verified' : 'disputed'
  r.history.push({ id: uid(), old_status: old, new_status: r.status, note: `Engineer review (${payload.severity})`, created_at: nowIso() })
  save(db)
  return hydrate(db, r)
}

/* ---------- audio prediction (local, demo mode) ---------- */
export async function predict(blob) {
  const buf = await blob.arrayBuffer()
  const Ctx = window.AudioContext || window.webkitAudioContext
  const ctx = new Ctx()
  let audio
  try {
    audio = await ctx.decodeAudioData(buf.slice(0))
  } catch {
    await ctx.close()
    throw new Error('Could not read this audio — record again or upload a .wav file')
  }
  const data = audio.getChannelData(0)
  await ctx.close()

  // zero-crossing rate = a cheap brightness proxy (high freq -> high ZCR)
  let zc = 0
  for (let i = 1; i < data.length; i++) {
    if ((data[i - 1] < 0) !== (data[i] < 0)) zc++
  }
  const zcr = zc / data.length

  let verdict, confidence
  if (zcr > 0.32) { verdict = 'Normal'; confidence = Math.min(0.97, 0.8 + (zcr - 0.32) * 2) }
  else if (zcr > 0.1) { verdict = 'Warning'; confidence = 0.62 + Math.abs(zcr - 0.2) * 1.4 }
  else { verdict = 'Danger'; confidence = Math.min(0.95, 0.78 + (0.1 - zcr) * 3) }

  return {
    verdict,
    confidence: +Math.min(0.99, confidence).toFixed(3),
    features: 22,
    note: 'Demo mode: local browser heuristic. Connect the API for the trained model.',
  }
}

/* ---------- engineers ---------- */
export async function applyEngineer(payload) {
  const user = requireUser()
  if (user.role !== 'engineer') throw new Error('Sign up as an engineer to apply')
  const db = load()
  db.profiles[user.id] = { ...(db.profiles[user.id] || {}), ...payload, user_id: user.id, status: 'pending', reject_reason: null, created_at: nowIso() }
  save(db)
  return db.profiles[user.id]
}

export async function engineerMe() {
  const user = requireUser()
  const db = load()
  const p = db.profiles[user.id]
  if (!p) throw new Error('No engineer profile')
  return p
}

export async function engineerQueue() {
  const user = requireUser()
  if (user.role !== 'engineer' || !user.is_verified) throw new Error('Only verified engineers can review')
  const db = load()
  return db.reports
    .filter((r) => ['submitted', 'ai_screened', 'under_review'].includes(r.status))
    .map((r) => ({ ...hydrate(db, r), photo_count: (r.photos || []).length }))
}

/* ---------- admin ---------- */
export async function adminVerifications() {
  const user = requireUser()
  if (user.role !== 'admin') throw new Error('Admin only')
  const db = load()
  return Object.values(db.profiles)
    .filter((p) => p.status === 'pending')
    .map((p) => {
      const u = db.users.find((x) => x.id === p.user_id)
      return { ...p, name: u?.name, email: u?.email }
    })
}

export async function adminDecision(userId, { action, reason }) {
  const user = requireUser()
  if (user.role !== 'admin') throw new Error('Admin only')
  const db = load()
  const p = db.profiles[userId]
  const u = db.users.find((x) => x.id === userId)
  if (!p || !u) throw new Error('Engineer application not found')
  if (action === 'approve') { p.status = 'approved'; p.reject_reason = null; u.is_verified = true }
  else { p.status = 'rejected'; p.reject_reason = reason || 'Documents not clear'; u.is_verified = false }
  save(db)
  return publicUser(u)
}

export async function adminStats() {
  const user = requireUser()
  if (user.role !== 'admin') throw new Error('Admin only')
  const db = load()
  const by_verdict = {}
  db.reports.forEach((r) => { by_verdict[r.ai_verdict || 'none'] = (by_verdict[r.ai_verdict || 'none'] || 0) + 1 })
  return {
    reports: db.reports.length,
    users: db.users.length,
    verified_engineers: db.users.filter((u) => u.role === 'engineer' && u.is_verified).length,
    pending_engineers: Object.values(db.profiles).filter((p) => p.status === 'pending').length,
    by_verdict,
  }
}

export function resetDemo() {
  localStorage.removeItem(KEY)
  localStorage.removeItem(TOKEN_KEY)
}
