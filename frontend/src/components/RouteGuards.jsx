// Page guards (UI only; the backend enforces auth on every request)
import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { useAuth } from '../context/AuthContext'

// While the session check runs
function FullPageSpinner() {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
      <div className="spinner" role="status" aria-label="Loading" />
    </div>
  )
}

export function ProtectedRoute() {
  const { user, checking } = useAuth()
  const location = useLocation()

  if (checking) return <FullPageSpinner />
  if (!user) {
    // Login sends the user back to `from`
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}

export function GuestRoute() {
  const { user, checking } = useAuth()

  if (checking) return <FullPageSpinner />
  if (user) return <Navigate to="/" replace />
  return <Outlet />
}
