import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { hrmsApi, getApiErrorMessage } from '@/api/hrmsClient'
import type { CreateUserDto, UpdateUserDto } from '@/api/hrmsApi'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { toastService } from '@/shared/services/toast.service'

const userSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  workEmail: z.string().min(1, 'Email is required').email('Invalid email'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .optional()
    .or(z.literal('')),
  username: z.string().optional(),
  employeeCode: z.string().optional(),
  departmentId: z.string().optional(),
  designationId: z.string().optional(),
  managerId: z.string().optional(),
  sourceOfHire: z.string().optional(),
  employmentType: z.string().optional(),
  employmentStatus: z.string().optional(),
  joiningDate: z.string().optional(),
  probationEndDate: z.string().optional(),
  confirmationDate: z.string().optional(),
  lastWorkingDay: z.string().optional(),
  workLocation: z.string().optional(),
  personalEmail: z.string().email('Invalid email').optional().or(z.literal('')),
  personalPhone: z.string().optional(),
  dateOfBirth: z.string().optional(),
  gender: z.string().optional(),
})

type UserFormData = z.infer<typeof userSchema>

export function UserFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isEdit = !!id

  const { data: existingUser, isLoading } = useQuery({
    queryKey: ['users', id],
    queryFn: () => hrmsApi.users.userControllerFindOne(id!).then((res) => res.data),
    enabled: isEdit,
  })

  const saveMutation = useMutation({
    mutationFn: async (data: UserFormData) => {
      const payload: any = { ...data }
      if (!payload.password) delete payload.password
      if (isEdit) {
        await hrmsApi.users.userControllerUpdate(id!, payload as UpdateUserDto)
      } else {
        await hrmsApi.users.userControllerCreate(payload as CreateUserDto)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      navigate('/dashboard/users')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, isEdit ? 'Unable to update user' : 'Unable to create user'))
    },
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
  })

  useEffect(() => {
    if (existingUser) {
      reset({
        firstName: existingUser.firstName,
        lastName: existingUser.lastName,
        workEmail: existingUser.workEmail,
        username: existingUser.username || '',
        employeeCode: existingUser.employeeCode || '',
        departmentId: existingUser.departmentId || '',
        designationId: existingUser.designationId || '',
        managerId: existingUser.managerId || '',
        sourceOfHire: existingUser.sourceOfHire || '',
        employmentType: existingUser.employmentType || '',
        employmentStatus: existingUser.employmentStatus || '',
        joiningDate: existingUser.joiningDate || '',
        probationEndDate: existingUser.probationEndDate || '',
        confirmationDate: existingUser.confirmationDate || '',
        lastWorkingDay: existingUser.lastWorkingDay || '',
        workLocation: existingUser.workLocation || '',
        personalEmail: existingUser.personalEmail || '',
        personalPhone: existingUser.personalPhone || '',
        dateOfBirth: existingUser.dateOfBirth || '',
        gender: existingUser.gender || '',
      })
    }
  }, [existingUser, reset])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">
          {isEdit ? 'Edit User' : 'Create User'}
        </h2>
        <p className="text-muted-foreground">
          {isEdit ? 'Update user information' : 'Add a new user to the system'}
        </p>
      </div>

      <form onSubmit={handleSubmit((data) => saveMutation.mutate(data))} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">First Name *</label>
                <input
                  {...register('firstName')}
                  className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
                {errors.firstName && (
                  <p className="text-sm text-destructive">{errors.firstName.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Last Name *</label>
                <input
                  {...register('lastName')}
                  className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
                {errors.lastName && (
                  <p className="text-sm text-destructive">{errors.lastName.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Work Email *</label>
              <input
                {...register('workEmail')}
                type="email"
                className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
              {errors.workEmail && (
                <p className="text-sm text-destructive">{errors.workEmail.message}</p>
              )}
            </div>

            {!isEdit && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Password *</label>
                <input
                  {...register('password')}
                  type="password"
                  className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
                {errors.password && (
                  <p className="text-sm text-destructive">{errors.password.message}</p>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Username</label>
                <input
                  {...register('username')}
                  className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Employee Code</label>
                <input
                  {...register('employeeCode')}
                  className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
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
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Employment Type</label>
                <select
                  {...register('employmentType')}
                  className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Select...</option>
                  <option value="full_time">Full Time</option>
                  <option value="part_time">Part Time</option>
                  <option value="contract">Contract</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Employment Status</label>
                <select
                  {...register('employmentStatus')}
                  className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Select...</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="terminated">Terminated</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Source of Hire</label>
                <input
                  {...register('sourceOfHire')}
                  className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Work Location</label>
                <input
                  {...register('workLocation')}
                  className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Joining Date</label>
                <input
                  {...register('joiningDate')}
                  type="date"
                  className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Probation End Date</label>
                <input
                  {...register('probationEndDate')}
                  type="date"
                  className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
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
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Personal Email</label>
                <input
                  {...register('personalEmail')}
                  type="email"
                  className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
                {errors.personalEmail && (
                  <p className="text-sm text-destructive">{errors.personalEmail.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Personal Phone</label>
                <input
                  {...register('personalPhone')}
                  className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Date of Birth</label>
                <input
                  {...register('dateOfBirth')}
                  type="date"
                  className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Gender</label>
                <select
                  {...register('gender')}
                  className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Select...</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => navigate('/dashboard/users')}>
            Cancel
          </Button>
          <Button type="submit" disabled={saveMutation.isPending}>
            {saveMutation.isPending ? 'Saving...' : isEdit ? 'Update User' : 'Create User'}
          </Button>
        </div>
      </form>
    </div>
  )
}
