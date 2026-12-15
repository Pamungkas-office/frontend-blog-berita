import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Loading } from '../common/Loading'

interface AuthRedirectProps {
  children: React.ReactNode
}

export function AuthRedirect({ children }: AuthRedirectProps) {
  const { isAuthenticated, cachedRole, authLoading } = useAuth()

  // Immediately redirect admins synchronously using cached user or JWT role claim
  if (isAuthenticated && (cachedRole === 'admin' || cachedRole === 'super_admin')) {
    return (
      <Navigate
        to={cachedRole === 'super_admin' ? '/super-admin/dashboard' : '/admin/dashboard'}
        replace
      />
    )
  }

  // Only wait if a token exists whose role could not be determined synchronously
  if (isAuthenticated && !cachedRole && authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading />
      </div>
    )
  }

  return <>{children}</>
}
