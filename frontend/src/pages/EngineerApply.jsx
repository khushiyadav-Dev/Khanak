import { useEffect, useState } from 'react'
import * as api from '../api/client'
import { useAuth } from '../context/AuthContext'

const EMPTY = { degree: '', branch: '', college: '', grad_year: '', certificate_url: '', iei_no: '', linkedin: '' }

export default function EngineerApply() {
  const { user } = useAuth()
  const [form, setForm] = useState(EMPTY)
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!user) return
    api.engineerMe().then((p) => {
      setProfile(p)
      if (p.degree) setForm({
        degree: p.degree || '', branch: p.branch || '', college: p.college || '',
        grad_year: p.grad_year || '', certificate_url: p.certificate_url || '',
        iei_no: p.iei_no || '', linkedin: p.linkedin || '',
      })
    }).catch(() => {})
  }, [user])

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const p = await api.applyEngineer({ ...form, grad_year: Number(form.grad_year) || 0 })
      setProfile(p)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-12">
      <div className="mono-label text-amber">Verification</div>
      <h1 className="display mt-1 text-4xl">Engineer verification form</h1>
      <p className="mt-2 text-sm text-dim">
        Admin aapki details check karega. Approve hone tak aap report bana sakte ho, par review nahi likh sakte.
      </p>

      {profile && (
        <div className="mt-4 rounded-xl border border-white/15 bg-panel px-4 py-3 text-xs text-dim">
          Status: <span className="font-mono uppercase">{profile.status}</span>
          {profile.reject_reason ? ` — ${profile.reject_reason}` : ''}
        </div>
      )}

      <form onSubmit={submit} className="mt-6 space-y-3 text-sm">
        {[
          ['degree', 'Degree (B.Tech / B.E.)'],
          ['branch', 'Branch (Civil Engineering)'],
          ['college', 'College'],
          ['grad_year', 'Graduation year'],
          ['certificate_url', 'Certificate image URL (optional)'],
          ['iei_no', 'IEI membership number (optional)'],
          ['linkedin', 'LinkedIn URL (optional)'],
        ].map(([key, label]) => (
          <input
            key={key}
            required={!['certificate_url', 'iei_no', 'linkedin'].includes(key)}
            placeholder={label}
            value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-panel px-4 py-3 text-sm"
          />
        ))}
        {error && <p className="text-sm text-coral">{error}</p>}
        <button disabled={busy} className="rounded-full bg-amber px-5 py-2.5 font-bold text-ink disabled:opacity-50">
          {busy ? 'Sending…' : 'Submit for verification'}
        </button>
      </form>
    </div>
  )
}
