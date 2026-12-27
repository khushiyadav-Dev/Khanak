import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <div className="px-5 py-20 text-center text-dim">Loading…</div>
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  if (role && user.role !== role) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-20 text-center">
        <h1 className="display text-4xl">Not allowed</h1>
        <p className="mt-3 text-dim">This page needs a {role} account.</p>
      </div>
    )
  }
  return children
}
