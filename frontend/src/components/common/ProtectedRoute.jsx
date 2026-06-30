import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { LoadingCenter } from './UI'

const ProtectedRoute = ({ children, roles = [] }) => {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <div style={{ height: '100vh' }}><LoadingCenter /></div>
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  if (roles.length && !roles.includes(user.role)) return <Navigate to="/" replace />

  return children
}

export default ProtectedRoute
