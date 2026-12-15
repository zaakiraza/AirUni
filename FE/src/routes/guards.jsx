import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import Spinner from '../components/Spinner'
import { ROLES } from '../constants'

export function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Spinner fullPage />
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />
}

export function PublicOnlyRoute() {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return <Spinner fullPage />
  return isAuthenticated ? <Navigate to="/" replace /> : <Outlet />
}

export function AdminRoute() {
  const { user } = useAuth()
  return user?.role === ROLES.ADMIN ? <Outlet /> : <Navigate to="/" replace />
}
