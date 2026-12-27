import { useState } from 'react'
import { blobToWav, recordFor } from '../lib/audio'
import { predict } from '../api/client'
import Waveform from './Waveform'

/**
 * Records 2 seconds of audio (or accepts a .wav upload),
 * sends it to /api/predict and reports the verdict back to the parent.
 */
export default function AudioRecorder({ onResult, index = 1 }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [last, setLast] = useState(null)

  async function analyse(blob) {
    setBusy(true)
    setError('')
    try {
      const wav = await blobToWav(blob)
      const result = await predict(wav)
      const item = { ...result, duration: 2, index }
      setLast(item)
      onResult?.(item)
    } catch (e) {
      setError(e.message || 'Could not analyse this sound')
    } finally {
      setBusy(false)
    }
  }

  async function record() {
    setBusy(true)
    setError('')
    try {
      const blob = await recordFor(2)
      await analyse(blob)
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-panel p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="font-mono text-[10px] uppercase tracking-widest text-amber">Tap {index}</div>
        {last && <div className="font-mono text-[11px] text-dim">confidence {(last.confidence * 100).toFixed(0)}%</div>}
      </div>

      <div className="mt-3">
        <Waveform active={busy} color={last?.verdict === 'Danger' ? '#e2604a' : last?.verdict === 'Warning' ? '#e8b04b' : '#58c2a0'} height={48} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={record}
          disabled={busy}
          className="rounded-full bg-amber px-4 py-2 text-sm font-bold text-ink disabled:opacity-50"
        >
          {busy ? 'Listening…' : 'Record 2 sec'}
        </button>

        <label className="cursor-pointer rounded-full border border-white/15 px-4 py-2 text-sm text-dim hover:border-amber hover:text-amber">
          Upload .wav
          <input
            type="file"
            accept="audio/wav,audio/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && analyse(e.target.files[0])}
          />
        </label>

        {last && (
          <span className="font-mono text-[11px] uppercase tracking-widest text-sand">
            {last.verdict}
          </span>
        )}
      </div>

      {error && <p className="mt-3 text-xs text-coral">{error}</p>}
    </div>
  )
}
