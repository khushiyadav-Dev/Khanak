import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import * as api from '../api/client'
import ReportCard from '../components/ReportCard'
import MapView from '../components/MapView'
import Waveform from '../components/Waveform'

export default function Home() {
  const [reports, setReports] = useState([])

  useEffect(() => {
    api.listReports({ limit: 6 }).then(setReports).catch(() => {})
  }, [])

  return (
    <div className="mx-auto max-w-6xl px-5">
      {/* hero */}
      <section className="grid items-center gap-10 py-14 md:grid-cols-2 md:py-20">
        <div>
          <div className="mono-label">Acoustic bridge screening · Lucknow, India</div>
          <h1 className="display mt-4 text-5xl leading-[0.98] md:text-6xl">
            Sunno, bridge <em className="text-amber">kya keh raha hai.</em>
          </h1>
          <p className="mt-5 max-w-md text-dim">
            Concrete pe ek halka tap, do second ka sound — Khanak batata hai ki andar solid hai, hollow hai ya cracked.
            Free, kisi bhi phone se, Hindi aur English me.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/report/new" className="rounded-full bg-amber px-5 py-3 text-sm font-bold text-ink hover:brightness-110">
              Report banao
            </Link>
            <Link to="/how" className="rounded-full border border-white/20 px-5 py-3 text-sm hover:border-amber hover:text-amber">
              Kaise kaam karta hai
            </Link>
          </div>
          <div className="mt-10 flex flex-wrap gap-8">
            {[
              ['2s', 'ek tap ka sound'],
              ['22', 'sound features'],
              ['3', 'verdicts'],
              ['₹0', 'phone se, free'],
            ].map(([big, small]) => (
              <div key={small}>
                <div className="display text-3xl">{big}</div>
                <div className="mono-label">{small}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-white/15 bg-panel p-5 shadow-2xl">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-amber">
              <span className="tap-ping h-2 w-2 rounded-full bg-amber" /> Tap detected
            </span>
            <span className="mono-label">22 features</span>
          </div>
          <div className="mt-4">
            <Waveform active height={96} />
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span className="rounded-full border border-mint/60 bg-mint/10 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-mint">
              Normal
            </span>
            <span className="font-mono text-xs text-dim">confidence 94%</span>
          </div>
          <div className="mt-4 border-t border-white/10 pt-3 text-xs text-mute">
            Tap → waveform → verdict. Yahi 2 second ka loop hai.
          </div>
        </div>
      </section>

      {/* problem */}
      <section className="border-t border-white/10 py-14">
        <div className="mono-label text-amber">01</div>
        <h2 className="display mt-1 text-4xl">Problem kya hai</h2>
        <p className="mt-3 max-w-2xl text-dim">
          Bridge ya deewar ke andar ki daraarein aur hollow pocket bahar se dikhte hi nahi. Aur jahan dikhte hain,
          wahan test karna mehnga padta hai.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            ['Andar chhupa hota hai', 'Cracks dikhte nahi', 'Concrete ke andar ki kharabi bahar se pata nahi chalti — jab tak wo bahar na aaye.'],
            ['Kharcha', 'Test mehnga hai', 'Sensor se poori monitoring karane me lakhs lagte hain — chhote shehar aur panchayat ise skip kar dete hain.'],
            ['Trained kaan', 'Har kisi ke paas nahi', 'Hammer se tap karna sasta hai, par solid aur hollow sound me fark sirf trained kaan kar sakta hai.'],
          ].map(([k, h, p]) => (
            <div key={h} className="rounded-2xl border border-white/10 bg-panel p-5">
              <div className="mono-label text-amber">{k}</div>
              <h3 className="display mt-2 text-2xl">{h}</h3>
              <p className="mt-1 text-sm text-dim">{p}</p>
            </div>
          ))}
        </div>
      </section>

      {/* latest reports */}
      <section className="border-t border-white/10 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mono-label text-amber">02</div>
            <h2 className="display mt-1 text-4xl">Public record</h2>
            <p className="mt-2 max-w-xl text-dim">Har report ka ek public record — kaunsi bridge, kahan, kya verdict, kaunse engineer ne review kiya.</p>
          </div>
          <Link to="/dashboard" className="text-sm text-amber hover:underline">Saari reports dekho →</Link>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {reports.slice(0, 6).map((r) => <ReportCard key={r.id} report={r} />)}
        </div>
      </section>

      {/* map */}
      <section className="border-t border-white/10 py-14">
        <div className="mono-label text-amber">03</div>
        <h2 className="display mt-1 text-4xl">Map pe dekho</h2>
        <p className="mt-2 max-w-xl text-dim">Har marker ek report hai — rang verdict batata hai: mint = Normal, amber = Warning, coral = Danger.</p>
        <div className="mt-6">
          <MapView reports={reports} />
        </div>
      </section>

      {/* engineers */}
      <section className="border-t border-white/10 py-14">
        <div className="mono-label text-amber">04</div>
        <h2 className="display mt-1 text-4xl">For engineers — verified bano</h2>
        <p className="mt-2 max-w-xl text-dim">
          Koi bhi "engineer" naam likh kar review nahi kar sakta. Har engineer ka verification hota hai — degree,
          college, certificate.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-2 font-mono text-xs">
          {['Signup', 'Engineer role', 'Proof upload', 'Admin review', 'Verified badge'].map((s, i) => (
            <span key={s} className="flex items-center gap-2">
              <span className={`rounded-full border px-3 py-1.5 ${i === 4 ? 'border-mint bg-mint/10 text-mint' : 'border-white/15 bg-panel text-dim'}`}>{s}</span>
              {i < 4 && <span className="text-mute">→</span>}
            </span>
          ))}
        </div>
        <Link to="/signup" className="mt-6 inline-block rounded-full border border-white/20 px-5 py-2.5 text-sm hover:border-amber hover:text-amber">
          Engineer account banao
        </Link>
      </section>
    </div>
  )
}
