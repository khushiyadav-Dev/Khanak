export default function VerdictBadge({ verdict, size = 'md' }) {
  const styles = {
    Normal: 'text-mint border-mint/60 bg-mint/10',
    Warning: 'text-amber border-amber/60 bg-amber/10',
    Danger: 'text-coral border-coral/60 bg-coral/10',
    Disputed: 'text-sand border-sand/30 bg-sand/10',
  }
  const cls = styles[verdict] || 'text-dim border-sand/20 bg-white/5'
  const pad = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-[11px]'
  return (
    <span className={`inline-block rounded-full border font-mono uppercase tracking-widest ${pad} ${cls}`}>
      {verdict || '—'}
    </span>
  )
}
