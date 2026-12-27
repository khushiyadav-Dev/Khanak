import { useState } from 'react'

/** Pick up to 6 photos. In demo mode each file becomes a data URL. */
export default function PhotoUpload({ photos, onChange, max = 6 }) {
  const [error, setError] = useState('')

  function addFiles(fileList) {
    setError('')
    const files = Array.from(fileList).slice(0, max - photos.length)
    if (!files.length) return
    Promise.all(
      files.map((file) => new Promise((resolve) => {
        const reader = new FileReader()
        reader.onload = () => resolve({ url: reader.result, caption: file.name.replace(/\.[^.]+$/, '') })
        reader.readAsDataURL(file)
      })),
    ).then((items) => onChange([...photos, ...items]))
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.map((p, i) => (
          <div key={i} className="relative overflow-hidden rounded-xl border border-white/10 bg-panel">
            <img src={p.url} alt={p.caption || `photo ${i + 1}`} className="h-32 w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(photos.filter((_, j) => j !== i))}
              className="absolute right-1 top-1 rounded-full bg-ink/80 px-2 py-0.5 text-xs text-coral"
              aria-label="Remove photo"
            >
              ×
            </button>
          </div>
        ))}

        {photos.length < max && (
          <label className="flex h-32 cursor-pointer items-center justify-center rounded-xl border border-dashed border-white/20 bg-panel text-sm text-dim hover:border-amber hover:text-amber">
            + Add photo
            <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => addFiles(e.target.files)} />
          </label>
        )}
      </div>
      <p className="mt-2 text-xs text-mute">
        {photos.length}/{max} photos. Good shots: crack close-up, full bridge, underside, pillar, railing.
      </p>
      {error && <p className="text-xs text-coral">{error}</p>}
    </div>
  )
}
