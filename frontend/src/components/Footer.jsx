import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-white/10 px-5 py-10">
      <div className="mx-auto flex max-w-6xl flex-wrap items-start justify-between gap-6 text-sm text-mute">
        <div>
          <div className="display text-2xl text-sand">Khanak</div>
          <div className="mt-1">Acoustic bridge screening — tap, listen, know.</div>
        </div>
        <div>
          <div>Built by Khushi Yadav · B.Tech CSE (AI &amp; ML), Lucknow</div>
          <div className="mt-1 flex gap-4">
            <a className="border-b border-white/15 hover:border-amber hover:text-amber" href="https://github.com/khushiyadav-Dev" target="_blank" rel="noopener noreferrer">GitHub</a>
            <Link className="border-b border-white/15 hover:border-amber hover:text-amber" to="/how">How it works</Link>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-6 max-w-6xl rounded-xl border border-dashed border-amber/40 bg-amber/10 px-4 py-3 text-xs text-dim">
        Khanak is a screening aid — not a safety certificate. The final decision belongs to a qualified structural engineer. The model is trained on synthetic tap sounds.
      </div>
    </footer>
  )
}
