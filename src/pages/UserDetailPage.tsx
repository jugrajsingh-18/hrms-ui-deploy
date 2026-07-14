import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { hrmsApi } from '@/api/hrmsClient'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { ArrowLeft, Pencil } from 'lucide-react'

export function UserDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data: user, isLoading } = useQuery({
    queryKey: ['users', id],
    queryFn: () => hrmsApi.users.userControllerFindOne(id!).then((res) => res.data),
    enabled: !!id,
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">User not found.</p>
        <Button variant="outline" onClick={() => navigate('/dashboard/users')} className="mt-4">
          Back to Users
        </Button>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard/users')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h2 className="text-2xl font-bold text-foreground">{user.fullName}</h2>
            <p className="text-muted-foreground">{user.workEmail}</p>
          </div>
        </div>
        <Button onClick={() => navigate(`/dashboard/users/${user.id}/edit`)} className="gap-2">
          <Pencil className="w-4 h-4" />
          Edit
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Account Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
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
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded-full ${user.isSuperAdmin ? 'bg-purple-100 text-purple-700' : 'bg-muted text-muted-foreground'}`}
              >
                {user.isSuperAdmin ? 'Yes' : 'No'}
              </span>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded-full ${user.employmentStatus === 'active' ? 'bg-green-100 text-green-700' : 'bg-muted text-muted-foreground'}`}
              >
                {user.employmentStatus || 'N/A'}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Employment Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Employment Type</p>
              <p className="font-medium text-foreground capitalize">{user.employmentType || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Source of Hire</p>
              <p className="font-medium text-foreground">{user.sourceOfHire || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Work Location</p>
              <p className="font-medium text-foreground">{user.workLocation || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Department ID</p>
              <p className="font-medium text-foreground">{user.departmentId || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Designation ID</p>
              <p className="font-medium text-foreground">{user.designationId || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Manager ID</p>
              <p className="font-medium text-foreground">{user.managerId || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Joining Date</p>
              <p className="font-medium text-foreground">{user.joiningDate || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Probation End Date</p>
              <p className="font-medium text-foreground">{user.probationEndDate || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Confirmation Date</p>
              <p className="font-medium text-foreground">{user.confirmationDate || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Last Working Day</p>
              <p className="font-medium text-foreground">{user.lastWorkingDay || 'N/A'}</p>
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
