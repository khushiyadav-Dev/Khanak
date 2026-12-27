const steps = [
  ['01', 'Tap', 'Concrete pe chhote hammer ya rod se halka tap karo.'],
  ['02', 'Record', '2 second ka sound phone se record karo — ya .wav upload karo.'],
  ['03', 'Features', 'App sabse loud tap kaat ke 22 sound features nikalta hai — centroid, rolloff, MFCC.'],
  ['04', 'Verdict', 'Random Forest batata hai — Normal, Warning ya Danger — confidence ke saath.'],
]

export default function HowItWorks() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-14">
      <div className="mono-label text-amber">How it works</div>
      <h1 className="display mt-2 text-5xl">Tap se verdict tak</h1>
      <p className="mt-4 text-dim">
        Koi app install nahi, koi sensor nahi. Sirf ek phone aur ek chhota hammer.
      </p>

      <ol className="mt-10 grid gap-4 sm:grid-cols-2">
        {steps.map(([n, h, p]) => (
          <li key={n} className="rounded-2xl border border-white/10 bg-panel p-5">
            <div className="display text-4xl text-amber">{n}</div>
            <h3 className="display mt-1 text-2xl">{h}</h3>
            <p className="mt-1 text-sm text-dim">{p}</p>
          </li>
        ))}
      </ol>

      <div className="mt-10 rounded-2xl border border-white/10 bg-panel p-5">
        <h2 className="display text-2xl">Verdict ka matlab</h2>
        <ul className="mt-3 space-y-3 text-sm text-dim">
          <li><span className="font-mono text-mint">NORMAL</span> — solid concrete, high frequency, chhoti ring. Koi action nahi.</li>
          <li><span className="font-mono text-amber">WARNING</span> — ho sakta hai hollow. Kuch aur points pe dobara check karo.</li>
          <li><span className="font-mono text-coral">DANGER</span> — dull, lambi ring. Structural engineer ko bulao.</li>
        </ul>
      </div>

      <div className="mt-6 rounded-2xl border border-dashed border-amber/40 bg-amber/10 p-5 text-sm text-dim">
        <strong className="text-sand">Zaroori baat:</strong> Khanak ek screening aid hai — safety certificate nahi.
        Final decision qualified structural engineer ka hota hai. Model abhi synthetic sounds pe trained hai.
      </div>
    </div>
  )
}
