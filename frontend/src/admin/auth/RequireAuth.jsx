import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './auth-context.js'

export default function RequireAuth({ children }) {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  if (!isAuthenticated) return <Navigate to="/admin/connexion" replace state={{ from: location }} />
  return children
}