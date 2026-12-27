export default function Stepper({ step, labels }) {
  return (
    <ol className="mb-8 flex flex-wrap items-center gap-2">
      {labels.map((label, i) => {
        const n = i + 1
        const state = n === step ? 'active' : n < step ? 'done' : 'todo'
        return (
          <li key={label} className="flex items-center gap-2">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full border font-mono text-xs ${
                state === 'active'
                  ? 'border-amber bg-amber text-ink'
                  : state === 'done'
                    ? 'border-mint bg-mint/20 text-mint'
                    : 'border-white/15 text-mute'
              }`}
            >
              {n}
            </span>
            <span className={`text-xs ${state === 'active' ? 'text-sand' : 'text-mute'}`}>{label}</span>
            {i < labels.length - 1 && <span className="mx-1 text-mute">→</span>}
          </li>
        )
      })}
    </ol>
  )
}
