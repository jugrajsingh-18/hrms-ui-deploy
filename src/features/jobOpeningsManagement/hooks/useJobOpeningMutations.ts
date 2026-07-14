import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  jobOpeningApi,
  type CreateJobOpeningPayload,
  type UpdateJobOpeningPayload,
} from '../api/jobOpening'
import { jobOpeningKeys} from './useJobOpeningQueries'
import { getApiErrorMessage, getApiMessage } from '@/api/hrmsClient'
import { toastService } from '@/shared/services/toast.service'

export function useCreateJobOpening() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateJobOpeningPayload) => jobOpeningApi.create(payload),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: jobOpeningKeys.all })
      toastService.success(getApiMessage(response) ?? 'Job opening created')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to create job opening'))
    },
  })
}

export function useUpdateJobOpening() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data:   UpdateJobOpeningPayload,
 }) =>
      jobOpeningApi.update(id, data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: jobOpeningKeys.all })
      toastService.success(getApiMessage(response) ?? 'Job opening updated')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to update job opening'))
    },
  })
}

export function useDeleteJobOpening() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => jobOpeningApi.delete(id),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: jobOpeningKeys.all })
      toastService.success(getApiMessage(response) ?? 'Job opening deleted')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to delete job opening'))
    },
  })
}