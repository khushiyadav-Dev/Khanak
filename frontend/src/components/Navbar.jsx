import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const links = [
  { to: '/', label: 'Home' },
  { to: '/how', label: 'How it works' },
]

export default function Navbar() {
  const { user, logout, demo } = useAuth()
  const { pathname } = useLocation()

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-5 py-3">
        <Link to="/" className="flex items-center gap-2">
          <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden="true">
            <circle cx="16" cy="16" r="14" fill="none" stroke="#e8b04b" strokeWidth="1.6" />
            <path d="M9 16h2.5l1.5-5 2.5 10 2-7 1.5 2H23" fill="none" stroke="#58c2a0" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="display text-2xl">Khanak</span>
        </Link>

        <nav className="ml-auto flex flex-wrap items-center gap-1 text-sm">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`rounded-full px-3 py-1.5 transition ${pathname === l.to ? 'bg-amber/10 text-amber' : 'text-dim hover:bg-amber/10 hover:text-amber'}`}
            >
              {l.label}
            </Link>
          ))}
          {user && (
            <Link to="/dashboard" className="rounded-full px-3 py-1.5 text-dim hover:bg-amber/10 hover:text-amber">
              Dashboard
            </Link>
          )}
          {user?.role === 'engineer' && (
            <Link to="/engineer" className="rounded-full px-3 py-1.5 text-dim hover:bg-amber/10 hover:text-amber">
              Engineer
            </Link>
          )}
          {user?.role === 'admin' && (
            <Link to="/admin" className="rounded-full px-3 py-1.5 text-dim hover:bg-amber/10 hover:text-amber">
              Admin
            </Link>
          )}

          {user ? (
            <button onClick={logout} className="ml-2 rounded-full border border-white/15 px-3 py-1.5 text-xs text-dim hover:border-amber hover:text-amber">
              Logout · {user.name.split(' ')[0]}
            </button>
          ) : (
            <Link to="/login" className="ml-2 rounded-full bg-amber px-4 py-1.5 text-sm font-bold text-ink hover:brightness-110">
              Login
            </Link>
          )}
        </nav>
      </div>
      {demo && (
        <div className="border-t border-white/5 bg-amber/10 px-5 py-1.5 text-center font-mono text-[10px] uppercase tracking-widest text-amber">
          Demo mode — data is stored in your browser. Demo logins: citizen@demo.dev · engineer@demo.dev · admin@demo.dev (password: demo1234)
        </div>
      )}
    </header>
  )
}
