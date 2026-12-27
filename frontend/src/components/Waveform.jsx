import { useMemo } from 'react'

/** A lightweight animated waveform made of CSS bars. */
export default function Waveform({ active = false, color = '#e8b04b', bars = 44, height = 64 }) {
  const seeds = useMemo(
    () => Array.from({ length: bars }, (_, i) => {
      const mid = 1 - Math.abs(i - bars / 2) / (bars / 2)
      return Math.max(10, Math.round(mid * 70 + ((i * 37) % 27)))
    }),
    [bars],
  )
  return (
    <div className="flex items-center gap-[2px]" style={{ height }}>
      {seeds.map((h, i) => (
        <span
          key={i}
          className={active ? 'wave-bar' : ''}
          style={{
            flex: 1,
            height: `${h}%`,
            borderRadius: 2,
            background: color,
            opacity: active ? 0.95 : 0.55,
            animationDelay: `${(i * 0.03).toFixed(2)}s`,
          }}
        />
      ))}
    </div>
  )
}
