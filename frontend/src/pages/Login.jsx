import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await login(email, password)
      navigate(location.state?.from || '/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <div className="mono-label text-amber">Login</div>
      <h1 className="display mt-1 text-4xl">Wapas aa gaye</h1>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <input
          type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border border-white/15 bg-panel px-4 py-3 text-sm"
        />
        <input
          type="password" required placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-xl border border-white/15 bg-panel px-4 py-3 text-sm"
        />
        {error && <p className="text-sm text-coral">{error}</p>}
        <button disabled={busy} className="w-full rounded-full bg-amber py-3 text-sm font-bold text-ink disabled:opacity-50">
          {busy ? 'Checking…' : 'Login'}
        </button>
      </form>
      <p className="mt-4 text-sm text-dim">
        Naya account chahiye? <Link to="/signup" className="text-amber hover:underline">Sign up</Link>
      </p>
    </div>
  )
}
