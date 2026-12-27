/**
 * Khanak API client.
 *
 * If VITE_API_URL is set, every call hits the FastAPI backend.
 * If it is empty (e.g. the GitHub Pages demo), we fall back to a small
 * in-browser "demo backend" that keeps everything in localStorage.
 */
import * as demo from './demo'

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
export const DEMO_MODE = !API_URL

const TOKEN_KEY = 'khanak_token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}
export function setToken(t) {
  if (t) localStorage.setItem(TOKEN_KEY, t)
  else localStorage.removeItem(TOKEN_KEY)
}

async function request(path, { method = 'GET', body, auth = true, isForm = false } = {}) {
  const headers = {}
  if (auth && getToken()) headers.Authorization = `Bearer ${getToken()}`
  if (body && !isForm) headers['Content-Type'] = 'application/json'

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  })

  if (!res.ok) {
    let detail = `Request failed (${res.status})`
    try {
      const data = await res.json()
      detail = data.detail || detail
    } catch {
      /* ignore */
    }
    throw new Error(detail)
  }
  return res.json()
}

/* ---------- auth ---------- */
export const signup = (payload) =>
  DEMO_MODE ? demo.signup(payload) : request('/api/auth/signup', { method: 'POST', body: payload, auth: false })

export const login = (payload) =>
  DEMO_MODE ? demo.login(payload) : request('/api/auth/login', { method: 'POST', body: payload, auth: false })

export const me = () => (DEMO_MODE ? demo.me() : request('/api/auth/me'))

/* ---------- reports ---------- */
export const listReports = (params = {}) => {
  if (DEMO_MODE) return demo.listReports(params)
  const q = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  ).toString()
  return request(`/api/reports${q ? `?${q}` : ''}`, { auth: false })
}

export const getReport = (id) =>
  DEMO_MODE ? demo.getReport(id) : request(`/api/reports/${id}`, { auth: false })

export const createReport = (payload) =>
  DEMO_MODE ? demo.createReport(payload) : request('/api/reports', { method: 'POST', body: payload })

export const addPhoto = (id, payload) =>
  DEMO_MODE ? demo.addPhoto(id, payload) : request(`/api/reports/${id}/photos`, { method: 'POST', body: payload })

export const changeStatus = (id, payload) =>
  DEMO_MODE ? demo.changeStatus(id, payload) : request(`/api/reports/${id}/status`, { method: 'PATCH', body: payload })

export const addReview = (id, payload) =>
  DEMO_MODE ? demo.addReview(id, payload) : request(`/api/reports/${id}/review`, { method: 'POST', body: payload })

/* ---------- audio prediction ---------- */
export const predict = (blob) => {
  if (DEMO_MODE) return demo.predict(blob)
  const form = new FormData()
  form.append('file', blob, 'tap.wav')
  return request('/api/predict', { method: 'POST', body: form, isForm: true })
}

/* ---------- engineers ---------- */
export const applyEngineer = (payload) =>
  DEMO_MODE ? demo.applyEngineer(payload) : request('/api/engineers/apply', { method: 'POST', body: payload })

export const engineerQueue = () =>
  DEMO_MODE ? demo.engineerQueue() : request('/api/engineers/queue')

export const engineerMe = () =>
  DEMO_MODE ? demo.engineerMe() : request('/api/engineers/me')

/* ---------- admin ---------- */
export const adminVerifications = () =>
  DEMO_MODE ? demo.adminVerifications() : request('/api/admin/verifications')

export const adminDecision = (userId, payload) =>
  DEMO_MODE ? demo.adminDecision(userId, payload) : request(`/api/admin/verifications/${userId}`, { method: 'POST', body: payload })

export const adminStats = () =>
  DEMO_MODE ? demo.adminStats() : request('/api/admin/stats')

/* ---------- media ---------- */
export const cloudinaryConfig = () => ({
  cloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '',
  uploadPreset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '',
})
