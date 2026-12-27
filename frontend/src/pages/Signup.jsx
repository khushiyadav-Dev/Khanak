import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'citizen' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const user = await signup(form)
      navigate(user.role === 'engineer' ? '/engineer/apply' : '/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <div className="mono-label text-amber">Sign up</div>
      <h1 className="display mt-1 text-4xl">Account banao</h1>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <input
          required minLength={2} placeholder="Naam" value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full rounded-xl border border-white/15 bg-panel px-4 py-3 text-sm"
        />
        <input
          type="email" required placeholder="Email" value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full rounded-xl border border-white/15 bg-panel px-4 py-3 text-sm"
        />
        <input
          type="password" required minLength={8} placeholder="Password (8+ characters)" value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full rounded-xl border border-white/15 bg-panel px-4 py-3 text-sm"
        />
        <div className="grid grid-cols-2 gap-2">
          {['citizen', 'engineer'].map((r) => (
            <button
              type="button" key={r}
              onClick={() => setForm({ ...form, role: r })}
              className={`rounded-xl border px-3 py-3 text-sm ${form.role === r ? 'border-amber bg-amber/10 text-amber' : 'border-white/15 text-dim'}`}
            >
              {r === 'citizen' ? 'Citizen — report bhejna hai' : 'Engineer — review karna hai'}
            </button>
          ))}
        </div>
        {error && <p className="text-sm text-coral">{error}</p>}
        <button disabled={busy} className="w-full rounded-full bg-amber py-3 text-sm font-bold text-ink disabled:opacity-50">
          {busy ? 'Creating…' : 'Create account'}
        </button>
      </form>
      <p className="mt-4 text-sm text-dim">
        Pehle se account hai? <Link to="/login" className="text-amber hover:underline">Login</Link>
      </p>
    </div>
  )
}
