import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  holidaysApi,
  type BulkCreateHolidayPayload,
  type CreateHolidayPayload,
  type DuplicateHolidayPayload,
  type UpdateHolidayPayload,
} from '../api/holiday.api'
import { holidayKeys } from './useHolidayQueries'
import { getApiErrorMessage, getApiMessage } from '@/api/hrmsClient'
import { toastService } from '@/shared/services/toast.service'

export function useCreateHoliday() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateHolidayPayload) => holidaysApi.create(payload),

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: holidayKeys.all,
      })

      toastService.success(getApiMessage(response) ?? 'Holiday created')
    },

    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to create holiday'))
    },
  })
}

export function useUpdateHoliday() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateHolidayPayload }) =>
      holidaysApi.update(id, data),

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: holidayKeys.all,
      })

      toastService.success(getApiMessage(response) ?? 'Holiday updated')
    },

    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to update holiday'))
    },
  })
}

export function useDeleteHoliday() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => holidaysApi.delete(id),

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: holidayKeys.all,
      })

      toastService.success(getApiMessage(response) ?? 'Holiday deleted')
    },

    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to delete holiday'))
    },
  })
}

export function useBulkCreateHolidays() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: BulkCreateHolidayPayload) => holidaysApi.bulkCreate(payload),

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: holidayKeys.all,
      })

      const summary = response.data.summary

      if (summary.totalFailed > 0 || summary.totalSkipped > 0) {
        toastService.warning('Holiday import processed', {
          description: [
            `Processed : ${summary.totalReceived}`,
            `Created  : ${summary.totalCreated}`,
            `Skipped  : ${summary.totalSkipped}`,
            `Failed   : ${summary.totalFailed}`,
          ].join('\n'),
        })
      } else {
        toastService.success('Holiday import completed', {
          description: [
            `Processed : ${summary.totalReceived}`,
            `Created  : ${summary.totalCreated}`,
            `Skipped  : ${summary.totalSkipped}`,
            `Failed   : ${summary.totalFailed}`,
          ].join('\n'),
        })
      }
    },

    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to import holidays'))
    },
  })
}

export function useDuplicateHolidayYear() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: DuplicateHolidayPayload) => holidaysApi.duplicateYear(payload),

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: holidayKeys.all,
      })

      const result = response.data

      const failureReasons = [...new Set(result.details.failed.map((item) => item.reason))]

      const description = [
        `Created : ${result.createdCount}`,
        `Updated : ${result.updatedCount}`,
        `Skipped : ${result.skippedCount}`,
        `Failed  : ${result.failedCount}`,

        ...(failureReasons.length > 0
          ? ['', 'Failure Reason:', ...failureReasons.map((reason) => `• ${reason}`)]
          : []),
      ].join('\n')

      if (
        result.createdCount === 0 &&
        result.updatedCount === 0 &&
        result.skippedCount === 0 &&
        result.failedCount === 0
      ) {
        toastService.warning(result.message ?? 'Holiday not exist in source year', {
          description
        })
      } else if (result.failedCount > 0 || result.skippedCount > 0) {
        toastService.warning(result.message ?? 'Holiday calendar processed', {
          description,
        })
      } else {
        toastService.success(result.message ?? 'Holiday calendar generated', {
          description,
        })
      }
    },

    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to generate holiday calendar'))
    },
  })
}

export function useBulkUpdateHolidayStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: holidaysApi.bulkUpdateStatus,

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: holidayKeys.all,
      })

      toastService.success(getApiMessage(response) ?? 'Holiday status updated')
    },

    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to update holiday status'))
    },
  })
}

export function useBulkDeleteHoliday() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: holidaysApi.bulkDelete,

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: holidayKeys.all,
      })

      const { summary, details } = response.data

      const failureReasons = [
        ...new Set(details.failed.map((item: { id: string; reason: string }) => item.reason)),
      ]

      const description = [
        `Deleted : ${summary.deleted}`,
        `Skipped : ${summary.skipped}`,
        `Failed  : ${summary.failed}`,

        ...(failureReasons.length > 0
          ? ['', 'Failure Reason:', ...failureReasons.map((reason) => `• ${reason}`)]
          : []),
      ].join('\n')

      if (summary.deleted === 0 && summary.skipped === 0 && summary.failed > 0) {
        toastService.error(summary.message ?? 'Bulk holiday deletion failed', {
          description,
        })
        return
      }

      if (summary.skipped > 0 || summary.failed > 0) {
        toastService.warning(summary.message ?? 'Bulk holiday deletion processed', {
          description,
        })
        return
      }

      toastService.success(summary.message ?? 'Bulk holiday deletion completed', {
        description,
      })
    },

    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to delete holidays'))
    },
  })
}
