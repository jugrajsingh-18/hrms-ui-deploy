import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  leaveBalancesApi,
  type AdjustLeaveBalancePayload,
} from '../api/leaveBalances'
import { leaveBalanceKeys } from './useLeaveBalanceQueries'
import { getApiErrorMessage } from '@/api/hrmsClient'
import { toastService } from '@/shared/services/toast.service'

type SaveLeaveBalanceChangesInput = {
  changes: Array<{ id: string; data: AdjustLeaveBalancePayload }>
  userId?: string
  year?: number
}

export function useSaveLeaveBalanceChanges() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ changes }: SaveLeaveBalanceChangesInput) =>
      Promise.all(changes.map((change) => leaveBalancesApi.adjust(change.id, change.data))),
    onSuccess: (_responses, variables) => {
      queryClient.invalidateQueries({ queryKey: leaveBalanceKeys.all })

      if (variables.userId) {
        queryClient.invalidateQueries({
          queryKey: leaveBalanceKeys.byUser(variables.userId, variables.year),
        })
      }

      for (const change of variables.changes) {
        queryClient.invalidateQueries({
          queryKey: leaveBalanceKeys.detail(change.id),
        })
      }

      toastService.success('Leave balances updated')
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to save leave balances'))
    },
  })
}
