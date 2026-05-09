import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import Loader from './Loader.jsx'

export default function ProtectedRoute({ children, admin }) {
  const { user, hydrated } = useAuth()
  const loc = useLocation()

  if (!hydrated) return <Loader label="Checking session" />
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname }} />

  if (admin && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />
  }

  return children
}
