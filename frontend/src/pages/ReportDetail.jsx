import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import * as api from '../api/client'
import VerdictBadge from '../components/VerdictBadge'
import { useAuth } from '../context/AuthContext'

const statusLabel = {
  submitted: 'Submitted', ai_screened: 'AI screened', under_review: 'Under review',
  verified: 'Verified', disputed: 'Disputed', repair_scheduled: 'Repair scheduled',
  repaired: 'Repaired', closed: 'Closed',
}

export default function ReportDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const [report, setReport] = useState(null)
  const [error, setError] = useState('')
  const [review, setReview] = useState({ agrees_with_ai: true, severity: 'medium', comment: '', recommended_action: '' })
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.getReport(id).then(setReport).catch((e) => setError(e.message))
  }, [id])

  async function submitReview(e) {
    e.preventDefault()
    setBusy(true)
    try {
      const updated = await api.addReview(id, review)
      setReport(updated)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function setStatus(status) {
    try {
      setReport(await api.changeStatus(id, { status }))
    } catch (err) {
      setError(err.message)
    }
  }

  if (error && !report) return <div className="px-5 py-20 text-center text-coral">{error}</div>
  if (!report) return <div className="px-5 py-20 text-center text-dim">Loading…</div>

  const canReview = user?.role === 'engineer' && user?.is_verified && !report.reviews.some((r) => r.engineer_id === user.id)
  const canChangeStatus = user && ['engineer', 'admin'].includes(user.role)

  return (
    <div className="mx-auto max-w-4xl px-5 py-12">
      <div className="mono-label text-amber">{report.code}</div>
      <h1 className="display mt-1 text-4xl">{report.bridge.name}</h1>
      <p className="text-sm text-mute">{report.bridge.area}, {report.bridge.city} · {report.material}</p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <VerdictBadge verdict={report.final_verdict || report.ai_verdict} />
        <span className="rounded-full border border-white/15 px-3 py-1 font-mono text-[11px] text-dim">{statusLabel[report.status] || report.status}</span>
        {report.ai_confidence != null && (
          <span className="font-mono text-[11px] text-mute">AI confidence {(report.ai_confidence * 100).toFixed(0)}%</span>
        )}
      </div>

      {report.problem_text && (
        <p className="mt-5 rounded-2xl border border-white/10 bg-panel p-4 text-sm text-dim">{report.problem_text}</p>
      )}

      {report.photos?.length > 0 && (
        <section className="mt-8">
          <h2 className="display text-2xl">Photos</h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {report.photos.map((p) => (
              <figure key={p.id} className="overflow-hidden rounded-xl border border-white/10 bg-panel">
                <img src={p.url} alt={p.caption || 'bridge photo'} className="h-36 w-full object-cover" />
                {p.caption && <figcaption className="px-2 py-1 text-[11px] text-mute">{p.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}

      {report.audio?.length > 0 && (
        <section className="mt-8">
          <h2 className="display text-2xl">Tap results</h2>
          <div className="mt-3 space-y-2">
            {report.audio.map((a, i) => (
              <div key={a.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-panel px-4 py-3 text-sm">
                <span className="font-mono text-xs text-mute">tap {i + 1}</span>
                <VerdictBadge verdict={a.verdict} size="sm" />
                <span className="font-mono text-xs text-dim">confidence {(a.confidence * 100).toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-8">
        <h2 className="display text-2xl">Engineer reviews</h2>
        {report.reviews.length === 0 ? (
          <p className="mt-2 text-sm text-mute">Abhi koi engineer review nahi aaya.</p>
        ) : (
          <div className="mt-3 space-y-3">
            {report.reviews.map((r) => (
              <div key={r.id} className="rounded-2xl border border-white/10 bg-panel p-4 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-mint">Verified engineer</span>
                  <span className="font-mono text-[11px] text-mute">severity: {r.severity}</span>
                  <span className="font-mono text-[11px] text-mute">{r.agrees_with_ai ? 'agrees with AI' : 'disagrees with AI'}</span>
                </div>
                <p className="mt-2 text-dim">{r.comment}</p>
                {r.recommended_action && <p className="mt-1 text-xs text-mute">Action: {r.recommended_action}</p>}
              </div>
            ))}
          </div>
        )}
      </section>

      {canReview && (
        <section className="mt-8 rounded-2xl border border-mint/30 bg-mint/5 p-5">
          <h2 className="display text-2xl">Review likho</h2>
          <form onSubmit={submitReview} className="mt-4 space-y-3 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={review.agrees_with_ai} onChange={(e) => setReview({ ...review, agrees_with_ai: e.target.checked })} />
              AI verdict se agree karte ho
            </label>
            <select
              value={review.severity}
              onChange={(e) => setReview({ ...review, severity: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-panel px-3 py-2"
            >
              <option value="low">Severity: low</option>
              <option value="medium">Severity: medium</option>
              <option value="high">Severity: high</option>
            </select>
            <textarea
              required
              minLength={3}
              placeholder="Kya dikha? Kya karna chahiye?"
              value={review.comment}
              onChange={(e) => setReview({ ...review, comment: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-panel px-3 py-2"
              rows={3}
            />
            <input
              placeholder="Recommended action (optional)"
              value={review.recommended_action}
              onChange={(e) => setReview({ ...review, recommended_action: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-panel px-3 py-2"
            />
            <button disabled={busy} className="rounded-full bg-mint px-5 py-2 font-bold text-ink disabled:opacity-50">
              {busy ? 'Saving…' : 'Submit review'}
            </button>
          </form>
        </section>
      )}

      {canChangeStatus && (
        <section className="mt-8">
          <h2 className="display text-2xl">Status badlo</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {['under_review', 'repair_scheduled', 'repaired', 'closed'].map((s) => (
              <button key={s} onClick={() => setStatus(s)} className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-dim hover:border-amber hover:text-amber">
                {statusLabel[s]}
              </button>
            ))}
          </div>
        </section>
      )}

      {report.history?.length > 0 && (
        <section className="mt-8">
          <h2 className="display text-2xl">History</h2>
          <ul className="mt-3 space-y-1 text-xs text-mute">
            {report.history.map((h) => (
              <li key={h.id}>{new Date(h.created_at).toLocaleString()} — {h.new_status}{h.note ? ` · ${h.note}` : ''}</li>
            ))}
          </ul>
        </section>
      )}

      {error && <p className="mt-4 text-sm text-coral">{error}</p>}
    </div>
  )
}
