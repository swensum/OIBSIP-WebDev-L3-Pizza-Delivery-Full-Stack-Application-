import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import FullPageLoader from './FullPageLoader.jsx'

const homeFor = (user) => (user.role === 'admin' ? '/admin' : '/app')

// Wraps pages that need a signed-in user of a given role.
export function RequireAuth({ role = 'user' }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <FullPageLoader />
  if (!user) {
    return <Navigate to={role === 'admin' ? '/admin/login' : '/login'} state={{ from: location }} replace />
  }
  if (user.role !== role) return <Navigate to={homeFor(user)} replace />
  return <Outlet />
}

// Wraps login/register pages: signed-in users are sent to where they belong.
export function GuestOnly() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <FullPageLoader />
  if (user) return <Navigate to={location.state?.from?.pathname || homeFor(user)} replace />
  return <Outlet />
}