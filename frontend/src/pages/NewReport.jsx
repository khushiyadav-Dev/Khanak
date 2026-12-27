import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as api from '../api/client'
import Stepper from '../components/Stepper'
import PhotoUpload from '../components/PhotoUpload'
import AudioRecorder from '../components/AudioRecorder'
import VerdictBadge from '../components/VerdictBadge'

const LABELS = ['Bridge', 'Photos', 'Audio', 'Verdict', 'Submit']

export default function NewReport() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const [bridge, setBridge] = useState({ bridge_name: '', city: '', area: '', material: 'concrete', lat: '', lng: '' })
  const [photos, setPhotos] = useState([])
  const [audio, setAudio] = useState([])
  const [problem, setProblem] = useState('')

  function next() {
    setError('')
    if (step === 1 && (!bridge.bridge_name || !bridge.city || !bridge.area)) {
      setError('Bridge ka naam, shehar aur area bharo')
      return
    }
    if (step === 3 && audio.length < 1) {
      setError('Kam se kam ek tap record karo')
      return
    }
    setStep((s) => Math.min(5, s + 1))
  }

  function back() {
    setError('')
    setStep((s) => Math.max(1, s - 1))
  }

  function useLocation() {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (pos) => setBridge((b) => ({ ...b, lat: pos.coords.latitude.toFixed(5), lng: pos.coords.longitude.toFixed(5) })),
      () => setError('Location nahi mili — area manually likho'),
    )
  }

  async function submit() {
    setBusy(true)
    setError('')
    try {
      const report = await api.createReport({
        bridge_name: bridge.bridge_name,
        city: bridge.city,
        area: bridge.area,
        material: bridge.material,
        lat: bridge.lat ? Number(bridge.lat) : null,
        lng: bridge.lng ? Number(bridge.lng) : null,
        problem_text: problem,
        audio: audio.map((a) => ({ verdict: a.verdict, confidence: a.confidence, duration: 2 })),
      })
      for (const p of photos) {
        await api.addPhoto(report.id, { url: p.url, caption: p.caption })
      }
      navigate(`/report/${report.id}`)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <div className="mono-label text-amber">New report</div>
      <h1 className="display mt-1 text-4xl">Nayi bridge report</h1>

      <div className="mt-8">
        <Stepper step={step} labels={LABELS} />
      </div>

      {step === 1 && (
        <div className="space-y-3">
          <input placeholder="Bridge ka naam" value={bridge.bridge_name}
            onChange={(e) => setBridge({ ...bridge, bridge_name: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-panel px-4 py-3 text-sm" />
          <div className="grid gap-3 sm:grid-cols-2">
            <input placeholder="Shehar" value={bridge.city}
              onChange={(e) => setBridge({ ...bridge, city: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-panel px-4 py-3 text-sm" />
            <input placeholder="Area" value={bridge.area}
              onChange={(e) => setBridge({ ...bridge, area: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-panel px-4 py-3 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {['concrete', 'iron'].map((m) => (
              <button key={m} type="button" onClick={() => setBridge({ ...bridge, material: m })}
                className={`rounded-xl border px-3 py-3 text-sm ${bridge.material === m ? 'border-amber bg-amber/10 text-amber' : 'border-white/15 text-dim'}`}>
                {m === 'concrete' ? 'Concrete' : 'Iron (experimental)'}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={useLocation} className="rounded-full border border-white/15 px-4 py-2 text-xs text-dim hover:border-amber hover:text-amber">
              Use my location
            </button>
            <span className="font-mono text-xs text-mute">
              {bridge.lat ? `${bridge.lat}, ${bridge.lng}` : 'location optional'}
            </span>
          </div>
        </div>
      )}

      {step === 2 && (
        <PhotoUpload photos={photos} onChange={setPhotos} />
      )}

      {step === 3 && (
        <div className="space-y-3">
          <p className="text-sm text-dim">
            Har tap 2 second ka. Kam se kam 2 taps karo — 3 se consensus strong hota hai.
          </p>
          {[0, 1, 2].map((i) => (
            <AudioRecorder key={i} index={i + 1} onResult={(r) => setAudio((prev) => [...prev.filter((x) => x.index !== r.index), r])} />
          ))}
          <p className="font-mono text-xs text-mute">{audio.length}/3 taps done</p>
        </div>
      )}

      {step === 4 && (
        <div className="rounded-2xl border border-white/10 bg-panel p-5">
          <h2 className="display text-2xl">Combined verdict</h2>
          {audio.length === 0 ? (
            <p className="mt-2 text-sm text-mute">Koi tap nahi.</p>
          ) : (
            <>
              <div className="mt-3 flex items-center gap-3">
                <VerdictBadge verdict={majority(audio)} />
                <span className="font-mono text-xs text-dim">
                  avg confidence {(audio.reduce((s, a) => s + a.confidence, 0) / audio.length * 100).toFixed(0)}%
                </span>
              </div>
              <ul className="mt-4 space-y-1 text-xs text-mute">
                {audio.map((a, i) => (
                  <li key={i}>tap {i + 1}: {a.verdict} · {(a.confidence * 100).toFixed(0)}%</li>
                ))}
              </ul>
            </>
          )}
          <p className="mt-4 text-xs text-mute">Ye screening aid hai — safety certificate nahi.</p>
        </div>
      )}

      {step === 5 && (
        <div className="space-y-3">
          <textarea
            rows={4}
            maxLength={500}
            placeholder="Problem likho — jaise: pillar pe crack hai, 2 saal se badh raha hai"
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-panel px-4 py-3 text-sm"
          />
          <div className="text-xs text-mute">
            {photos.length} photos · {audio.length} taps · {majority(audio) || 'no verdict'}
          </div>
        </div>
      )}

      {error && <p className="mt-4 text-sm text-coral">{error}</p>}

      <div className="mt-8 flex items-center justify-between">
        <button onClick={back} disabled={step === 1}
          className="rounded-full border border-white/15 px-5 py-2.5 text-sm text-dim disabled:opacity-30">
          ← Back
        </button>
        {step < 5 ? (
          <button onClick={next} className="rounded-full bg-amber px-5 py-2.5 text-sm font-bold text-ink">
            Next →
          </button>
        ) : (
          <button onClick={submit} disabled={busy} className="rounded-full bg-amber px-5 py-2.5 text-sm font-bold text-ink disabled:opacity-50">
            {busy ? 'Submitting…' : 'Submit report'}
          </button>
        )}
      </div>
    </div>
  )
}

function majority(audio) {
  if (!audio.length) return null
  const counts = {}
  audio.forEach((a) => { counts[a.verdict] = (counts[a.verdict] || 0) + 1 })
  return Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0]
}
