import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  leaveApplicationsApi,
  type ApproveLeaveApplicationPayload,
  type CancelLeaveApplicationPayload,
  type CreateLeaveApplicationPayload,
  type RejectLeaveApplicationPayload,
  type UpdateLeaveApplicationPayload,
} from '../api/leaveApplications'
import { leaveApplicationKeys } from './useLeaveApplicationQueries'
import { leaveBalanceKeys } from '@/features/leaveBalance/hooks/useLeaveBalanceQueries'
import { getApiErrorMessage, getApiMessage } from '@/api/hrmsClient'
import { toastService } from '@/shared/services/toast.service'

export function useCreateLeaveApplication() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateLeaveApplicationPayload) =>
      leaveApplicationsApi.create(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leaveApplicationKeys.all })
      queryClient.invalidateQueries({ queryKey: leaveBalanceKeys.all })
      toastService.success(getApiMessage(response) ?? 'Leave application submitted')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to submit leave application'))
    },
  })
}

export function useUpdateLeaveApplication() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateLeaveApplicationPayload }) =>
      leaveApplicationsApi.update(id, data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leaveApplicationKeys.all })
      toastService.success(getApiMessage(response) ?? 'Leave application updated')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to update leave application'))
    },
  })
}

export function useCancelLeaveApplication() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data?: CancelLeaveApplicationPayload }) =>
      leaveApplicationsApi.cancel(id, data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leaveApplicationKeys.all })
      toastService.success(getApiMessage(response) ?? 'Leave application cancelled')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to cancel leave application'))
    },
  })
}

export function useApproveLeaveApplication() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data?: ApproveLeaveApplicationPayload }) =>
      leaveApplicationsApi.approve(id, data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leaveApplicationKeys.all })
      toastService.success(getApiMessage(response) ?? 'Leave application approved')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to approve leave application'))
    },
  })
}

export function useRejectLeaveApplication() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data?: RejectLeaveApplicationPayload }) =>
      leaveApplicationsApi.reject(id, data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: leaveApplicationKeys.all })
      toastService.success(getApiMessage(response) ?? 'Leave application rejected')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to reject leave application'))
    },
  })
}
