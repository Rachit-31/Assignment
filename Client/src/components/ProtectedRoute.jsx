import { Navigate, useLocation } from 'react-router-dom'
import { getToken, getUser } from '../api/authApi.js'

/**
 * Frontend route guard.
 *
 * - NOT logged in  -> redirected to `redirectTo` (default '/login';
 *   i.e. you can't land on a protected page — you go to signup/login).
 * - `roles` set    -> logged-in user must have one of these roles,
 *   otherwise redirected to their own home.
 *
 * Usage: <ProtectedRoute><UserHome /></ProtectedRoute>
 *        <ProtectedRoute roles={['admin']} redirectTo="/admin/login">…</ProtectedRoute>
 */
export default function ProtectedRoute({ children, roles, redirectTo = '/login' }) {
  const location = useLocation()
  const token = getToken()
  const user = getUser()

  // Not authenticated -> send to signup / login, remember where they wanted to go.
  if (!token || !user) {
    return <Navigate to={redirectTo} replace state={{ from: location }} />
  }

  // Authenticated but wrong role -> send to their own home.
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />
  }

  return children
}
