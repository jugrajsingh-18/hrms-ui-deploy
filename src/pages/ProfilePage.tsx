import { useQuery } from '@tanstack/react-query'
import { hrmsApi } from '@/api/hrmsClient'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'

export function ProfilePage() {
  const { user: authUser } = useAuth()

  const { data: user, isLoading } = useQuery({
    queryKey: ['users', 'me'],
    queryFn: () => hrmsApi.users.userControllerMe().then((res) => res.data),
    enabled: !!authUser,
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary" />
      </div>
    )
  }

  if (!user) return null

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-bold text-foreground">My Profile</h2>
        <p className="text-muted-foreground">Your account information</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Account Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Full Name</p>
              <p className="font-medium text-foreground">{user.fullName}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Work Email</p>
              <p className="font-medium text-foreground">{user.workEmail}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Employee Code</p>
              <p className="font-medium text-foreground">{user.employeeCode || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Username</p>
              <p className="font-medium text-foreground">{user.username || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Super Admin</p>
              <p className="font-medium text-foreground">{user.isSuperAdmin ? 'Yes' : 'No'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Employment Status</p>
              <p className="font-medium text-foreground capitalize">{user.employmentStatus || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Employment Type</p>
              <p className="font-medium text-foreground capitalize">{user.employmentType || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Work Location</p>
              <p className="font-medium text-foreground">{user.workLocation || 'N/A'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Personal Email</p>
              <p className="font-medium text-foreground">{user.personalEmail || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Personal Phone</p>
              <p className="font-medium text-foreground">{user.personalPhone || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Date of Birth</p>
              <p className="font-medium text-foreground">{user.dateOfBirth || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Gender</p>
              <p className="font-medium text-foreground capitalize">{user.gender || 'N/A'}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
