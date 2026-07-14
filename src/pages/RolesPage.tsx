import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { hrmsApi, getApiErrorMessage } from '@/api/hrmsClient'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import type { RoleResponseDto } from '@/api/hrmsApi'
import { toastService } from '@/shared/services/toast.service'

export function RolesPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const { data: roles = [], isLoading } = useQuery({
    queryKey: ['roles'],
    queryFn: () => hrmsApi.roles.roleControllerFindAll().then((res) => res.data),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => hrmsApi.roles.roleControllerDelete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] })
      setDeleteId(null)
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to delete role'))
    },
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Role Management</h2>
          <p className="text-muted-foreground">Manage roles and permissions</p>
        </div>
        <Button onClick={() => navigate('/dashboard/roles/new')} className="gap-2">
          <Plus className="w-4 h-4" />
          Create Role
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Roles ({roles.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Name</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Identifier</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">Description</th>
                  <th className="text-right p-4 text-sm font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {roles.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-muted-foreground">
                      No roles found.
                    </td>
                  </tr>
                )}
                {roles.map((role: RoleResponseDto) => (
                  <tr key={role.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="p-4">
                      <p className="font-medium text-foreground">{role.name}</p>
                    </td>
                    <td className="p-4">
                      <code className="text-sm bg-muted px-2 py-0.5 rounded text-foreground">
                        {role.identifier}
                      </code>
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">{role.description || '-'}</td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon-sm" onClick={() => navigate(`/dashboard/roles/${role.id}/edit`)}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon-sm" onClick={() => setDeleteId(role.id)}>
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!deleteId}
        title="Confirm Delete"
        message="Are you sure you want to delete this role? This action cannot be undone."
        confirmLabel="Delete"
        variant="destructive"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  )
}
