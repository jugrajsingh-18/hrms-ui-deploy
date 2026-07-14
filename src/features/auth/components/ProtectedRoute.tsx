import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { saveRedirectPath } from '@/features/auth/utils/redirect'

interface ProtectedRouteProps {
  children: React.ReactNode
  requireSuperAdmin?: boolean
}

export function ProtectedRoute({ children, requireSuperAdmin }: ProtectedRouteProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, user, isLoading } = useAuth()

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      saveRedirectPath(location.pathname + location.search)
      navigate('/login', { replace: true })
      return
    }

    if (!isLoading && isAuthenticated && requireSuperAdmin && user) {
      if (!user.isSuperAdmin) {
        navigate('/unauthorized', { replace: true })
        return
      }
    }
  }, [isAuthenticated, isLoading, user, requireSuperAdmin, navigate])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return <>{children}</>
}
