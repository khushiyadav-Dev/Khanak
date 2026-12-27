import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import * as api from '../api/client'
import ReportCard from '../components/ReportCard'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
  const { user } = useAuth()
  const [reports, setReports] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api.listReports({ limit: 100 })
      .then((rows) => setReports(rows.filter((r) => r.user?.id === user?.id)))
      .catch((e) => setError(e.message))
  }, [user])

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <div className="mono-label text-amber">Dashboard</div>
      <h1 className="display mt-1 text-4xl">Namaste, {user?.name}</h1>
      <p className="mt-2 text-sm text-dim">
        Role: <span className="font-mono uppercase">{user?.role}</span>
        {user?.role === 'engineer' && (
          <span className="ml-2 font-mono uppercase">
            · {user.is_verified ? 'verified' : 'verification pending'}
          </span>
        )}
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/report/new" className="rounded-full bg-amber px-5 py-2.5 text-sm font-bold text-ink">
          Nayi report banao
        </Link>
        {user?.role === 'engineer' && (
          <Link to="/engineer" className="rounded-full border border-white/20 px-5 py-2.5 text-sm hover:border-amber hover:text-amber">
            Engineer queue
          </Link>
        )}
        {user?.role === 'admin' && (
          <Link to="/admin" className="rounded-full border border-white/20 px-5 py-2.5 text-sm hover:border-amber hover:text-amber">
            Admin panel
          </Link>
        )}
      </div>

      <h2 className="display mt-10 text-2xl">Meri reports</h2>
      {error && <p className="text-sm text-coral">{error}</p>}
      {reports.length === 0 ? (
        <p className="mt-3 text-sm text-mute">Abhi koi report nahi. Pehli report banao.</p>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reports.map((r) => <ReportCard key={r.id} report={r} />)}
        </div>
      )}
    </div>
  )
}
