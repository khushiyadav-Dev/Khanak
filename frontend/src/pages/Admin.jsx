import { useEffect, useState } from 'react'
import * as api from '../api/client'

export default function Admin() {
  const [stats, setStats] = useState(null)
  const [pending, setPending] = useState([])
  const [error, setError] = useState('')

  function load() {
    api.adminStats().then(setStats).catch((e) => setError(e.message))
    api.adminVerifications().then(setPending).catch((e) => setError(e.message))
  }

  useEffect(() => { load() }, [])

  async function decide(userId, action) {
    let reason = null
    if (action === 'reject') {
      reason = window.prompt('Reject karne ka reason likho:') || 'Documents not clear'
    }
    try {
      await api.adminDecision(userId, { action, reason })
      load()
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <div className="mono-label text-amber">Admin</div>
      <h1 className="display mt-1 text-4xl">Admin panel</h1>

      {stats && (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ['Reports', stats.reports],
            ['Users', stats.users],
            ['Verified engineers', stats.verified_engineers],
            ['Pending engineers', stats.pending_engineers],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-white/10 bg-panel p-4">
              <div className="display text-3xl">{v}</div>
              <div className="mono-label">{k}</div>
            </div>
          ))}
        </div>
      )}

      {error && <p className="mt-4 text-sm text-coral">{error}</p>}

      <h2 className="display mt-10 text-2xl">Engineer verification queue</h2>
      {pending.length === 0 ? (
        <p className="mt-2 text-sm text-mute">Koi pending application nahi.</p>
      ) : (
        <div className="mt-4 space-y-3">
          {pending.map((p) => (
            <div key={p.user_id} className="rounded-2xl border border-white/10 bg-panel p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="display text-xl">{p.name || 'Unnamed'}</div>
                  <div className="text-xs text-mute">{p.email}</div>
                  <div className="mt-2 text-sm text-dim">
                    {p.degree} · {p.branch} · {p.college} · {p.grad_year}
                  </div>
                  {p.iei_no && <div className="text-xs text-mute">IEI: {p.iei_no}</div>}
                  {p.linkedin && (
                    <a className="text-xs text-amber hover:underline" href={p.linkedin} target="_blank" rel="noopener noreferrer">
                      LinkedIn
                    </a>
                  )}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => decide(p.user_id, 'approve')} className="rounded-full bg-mint px-4 py-2 text-xs font-bold text-ink">
                    Approve
                  </button>
                  <button onClick={() => decide(p.user_id, 'reject')} className="rounded-full border border-coral/50 px-4 py-2 text-xs text-coral">
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
