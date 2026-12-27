import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import * as api from '../api/client'
import ReportCard from '../components/ReportCard'
import { useAuth } from '../context/AuthContext'

export default function EngineerQueue() {
  const { user } = useAuth()
  const [rows, setRows] = useState([])
  const [error, setError] = useState('')
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    if (!user) return
    api.engineerMe().then(setProfile).catch(() => {})
    api.engineerQueue().then(setRows).catch((e) => setError(e.message))
  }, [user])

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <div className="mono-label text-amber">Engineer</div>
      <h1 className="display mt-1 text-4xl">Review queue</h1>

      {profile && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className={`rounded-full border px-3 py-1 font-mono uppercase tracking-widest ${
            profile.status === 'approved' ? 'border-mint bg-mint/10 text-mint'
              : profile.status === 'rejected' ? 'border-coral bg-coral/10 text-coral'
                : 'border-amber bg-amber/10 text-amber'}`}>
            {profile.status}
          </span>
          <span className="text-mute">{profile.degree} · {profile.branch} · {profile.college}</span>
          {profile.status !== 'approved' && (
            <Link to="/engineer/apply" className="text-amber hover:underline">Verification form</Link>
          )}
        </div>
      )}

      {error && <p className="mt-4 text-sm text-coral">{error}</p>}

      {!error && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((r) => <ReportCard key={r.id} report={r} />)}
          {rows.length === 0 && <p className="text-sm text-mute">Queue khaali hai.</p>}
        </div>
      )}
    </div>
  )
}
