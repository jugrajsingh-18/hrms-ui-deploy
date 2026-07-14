import { useNavigate } from 'react-router-dom'
import { Button } from '@/shared/components/ui/button'

export function UnauthorizedPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <div className="text-center space-y-4">
        <h1 className="text-6xl font-bold text-foreground">403</h1>
        <h2 className="text-2xl font-semibold text-foreground">Access Denied</h2>
        <p className="text-muted-foreground max-w-md">
          You do not have permission to access this resource. If you believe this is an error,
          please contact your administrator.
        </p>

        <div className="pt-4">
          <Button onClick={() => navigate('/dashboard')}>Return to Dashboard</Button>
        </div>
      </div>
    </div>
  )
}
