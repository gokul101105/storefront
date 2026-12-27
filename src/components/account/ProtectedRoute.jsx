import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

export default function ProtectedRoute({ children }) {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn)
  const status = useAuthStore((s) => s.status)
  const location = useLocation()

  if (status !== 'ready') {
    return (
      <div className="wrap inner" aria-busy="true">
        <p>Checking your session…</p>
      </div>
    )
  }

  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  return children
}
