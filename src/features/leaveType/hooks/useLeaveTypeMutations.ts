import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  leaveTypesApi,
  type CreateLeaveTypePayload,
  type UpdateLeaveTypePayload,
} from '../api/leaveTypes'
import { leaveTypeKeys } from './useLeaveTypeQueries'
import { getApiErrorMessage, getApiMessage } from '@/api/hrmsClient'
import { toastService } from '@/shared/services/toast.service'

export function useCreateLeaveType() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateLeaveTypePayload) => leaveTypesApi.create(payload),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leaveTypeKeys.all })
      toastService.success(getApiMessage(response) ?? 'Leave type created')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to create leave type'))
    },
  })
}

export function useUpdateLeaveType() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateLeaveTypePayload }) =>
      leaveTypesApi.update(id, data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leaveTypeKeys.all })
      toastService.success(getApiMessage(response) ?? 'Leave type updated')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to update leave type'))
    },
  })
}

export function useDeleteLeaveType() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => leaveTypesApi.delete(id),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leaveTypeKeys.all })
      toastService.success(getApiMessage(response) ?? 'Leave type deleted')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to delete leave type'))
    },
  })
}
