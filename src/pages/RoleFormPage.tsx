import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { hrmsApi, getApiErrorMessage } from '@/api/hrmsClient'
import type { CreateRoleDto, UpdateRoleDto } from '@/api/hrmsApi'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { toastService } from '@/shared/services/toast.service'

const roleSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  identifier: z.string().min(1, 'Identifier is required'),
  description: z.string().optional(),
})

type RoleFormData = z.infer<typeof roleSchema>

export function RoleFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isEdit = !!id

  const { data: existingRole, isLoading } = useQuery({
    queryKey: ['roles', id],
    queryFn: () => hrmsApi.roles.roleControllerFindOne(id!).then((res) => res.data),
    enabled: isEdit,
  })

  const saveMutation = useMutation({
    mutationFn: async (data: RoleFormData) => {
      if (isEdit) {
        await hrmsApi.roles.roleControllerUpdate(id!, data as UpdateRoleDto)
      } else {
        await hrmsApi.roles.roleControllerCreate(data as CreateRoleDto)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] })
      navigate('/dashboard/roles')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, isEdit ? 'Unable to update role' : 'Unable to create role'))
    },
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RoleFormData>({
    resolver: zodResolver(roleSchema),
  })

  useEffect(() => {
    if (existingRole) {
      reset({
        name: existingRole.name,
        identifier: existingRole.identifier,
        description: existingRole.description || '',
      })
    }
  }, [existingRole, reset])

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
          {isEdit ? 'Edit Role' : 'Create Role'}
        </h2>
        <p className="text-muted-foreground">
          {isEdit ? 'Update role information' : 'Add a new role to the system'}
        </p>
      </div>

      <form onSubmit={handleSubmit((data) => saveMutation.mutate(data))} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Role Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Name *</label>
              <input
                {...register('name')}
                placeholder="e.g. HR Manager"
                className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
              {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Identifier *</label>
              <input
                {...register('identifier')}
                placeholder="e.g. hr_manager"
                className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
              {errors.identifier && (
                <p className="text-sm text-destructive">{errors.identifier.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Description</label>
              <textarea
                {...register('description')}
                placeholder="Describe the role and its permissions..."
                rows={3}
                className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => navigate('/dashboard/roles')}>
            Cancel
          </Button>
          <Button type="submit" disabled={saveMutation.isPending}>
            {saveMutation.isPending ? 'Saving...' : isEdit ? 'Update Role' : 'Create Role'}
          </Button>
        </div>
      </form>
    </div>
  )
}
