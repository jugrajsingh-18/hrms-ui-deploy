import { useAuth } from '@/features/auth/hooks/useAuth'
import { Card } from '@/shared/components/ui/card'

export function DashboardPage() {
  const { user } = useAuth()

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">
          Welcome, {user?.fullName || user?.workEmail}!
        </h2>
        <p className="text-muted-foreground">You are successfully logged in to the HRMS system.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Total Employees</p>
            <p className="text-3xl font-bold text-foreground">0</p>
            <p className="text-xs text-muted-foreground">Coming soon</p>
          </div>
        </Card>

        <Card className="p-6">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Active Departments</p>
            <p className="text-3xl font-bold text-foreground">0</p>
            <p className="text-xs text-muted-foreground">Coming soon</p>
          </div>
        </Card>

        <Card className="p-6">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Role</p>
            <p className="text-2xl font-bold text-foreground capitalize">
              {user?.isSuperAdmin ? 'Super Admin' : 'User'}
            </p>
          </div>
        </Card>
      </div>

      <div>
        <h3 className="text-xl font-bold text-foreground mb-4">Quick Links</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {user?.isSuperAdmin && (
            <Card className="p-6 hover:border-primary transition-colors cursor-pointer">
              <h4 className="font-semibold text-foreground mb-2">User Management</h4>
              <p className="text-sm text-muted-foreground">
                Manage employee records, roles, and permissions
              </p>
            </Card>
          )}
          {user?.isSuperAdmin && (
            <Card className="p-6 hover:border-primary transition-colors cursor-pointer">
              <h4 className="font-semibold text-foreground mb-2">Role Management</h4>
              <p className="text-sm text-muted-foreground">Define roles and access permissions</p>
            </Card>
          )}
          <Card className="p-6 hover:border-primary transition-colors cursor-pointer">
            <h4 className="font-semibold text-foreground mb-2">My Profile</h4>
            <p className="text-sm text-muted-foreground">
              View your personal and employment information
            </p>
          </Card>
        </div>
      </div>

      <Card className="p-6 bg-muted">
        <h3 className="font-semibold text-foreground mb-3">Account Info</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">User ID</p>
            <p className="font-mono text-foreground break-all">{user?.id || 'N/A'}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Email</p>
            <p className="font-mono text-foreground">{user?.workEmail || 'N/A'}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Employee Code</p>
            <p className="font-mono text-foreground">{user?.employeeCode || 'N/A'}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Super Admin</p>
            <p className="font-mono text-foreground">{user?.isSuperAdmin ? 'Yes' : 'No'}</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
