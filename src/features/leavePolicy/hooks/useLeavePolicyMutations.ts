import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  leavePoliciesApi,
  type ApplyLeavePolicyPayload,
  type CreateLeavePolicyPayload,
  type UpdateLeavePolicyPayload,
} from '../api/leavePolicies'
import { leavePolicyKeys } from './useLeavePolicyQueries'
import { leaveBalanceKeys } from '@/features/leaveBalance/hooks/useLeaveBalanceQueries'
import { getApiErrorMessage, getApiMessage } from '@/api/hrmsClient'
import { toastService } from '@/shared/services/toast.service'

export function useCreateLeavePolicy() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateLeavePolicyPayload) => leavePoliciesApi.create(payload),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leavePolicyKeys.all })
      toastService.success(getApiMessage(response) ?? 'Leave policy created')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to create leave policy'))
    },
  })
}

export function useUpdateLeavePolicy() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateLeavePolicyPayload }) =>
      leavePoliciesApi.update(id, data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leavePolicyKeys.all })
      toastService.success(getApiMessage(response) ?? 'Leave policy updated')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to update leave policy'))
    },
  })
}

export function useDeleteLeavePolicy() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => leavePoliciesApi.delete(id),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leavePolicyKeys.all })
      toastService.success(getApiMessage(response) ?? 'Leave policy deleted')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to delete leave policy'))
    },
  })
}

export function useApplyLeavePolicy() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ApplyLeavePolicyPayload }) =>
      leavePoliciesApi.applyToEmployees(id, data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leavePolicyKeys.all })
      toastService.success(response.data.message)
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to apply policy changes to employees'))
    },
  })
}
