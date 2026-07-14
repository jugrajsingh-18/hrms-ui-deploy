import { useQuery, keepPreviousData } from '@tanstack/react-query'
import {
  leaveBalancesApi,
  type ListLeaveBalancesQuery,
  type PaginatedEmployeeBalanceSummaryResponseDto,
} from '../api/leaveBalances'

export const leaveBalanceKeys = {
  all: ['leave-balances'] as const,
  list: (query: ListLeaveBalancesQuery) =>
    ['leave-balances', 'list', query] as const,
  detail: (id: string) => ['leave-balances', 'detail', id] as const,
  byUser: (userId: string, year?: number) =>
    ['leave-balances', 'user', userId, year] as const,
}

export function useEmployeeBalanceSummaries(query: ListLeaveBalancesQuery) {
  return useQuery({
    queryKey: leaveBalanceKeys.list({ ...query, groupBy: 'employee' }),
    queryFn: async () => {
      const response = await leaveBalancesApi.findAll({
        ...query,
        groupBy: 'employee',
      })
      return response.data as PaginatedEmployeeBalanceSummaryResponseDto
    },
    placeholderData: keepPreviousData,
  })
}

export function useUserLeaveBalances(userId: string | undefined, year?: number) {
  return useQuery({
    queryKey: leaveBalanceKeys.byUser(userId!, year),
    queryFn: () =>
      leaveBalancesApi.findByUserId(userId!, { year }).then((res) => res.data),
    enabled: !!userId,
  })
}

export function useLeaveBalance(id: string | undefined) {
  return useQuery({
    queryKey: leaveBalanceKeys.detail(id!),
    queryFn: () => leaveBalancesApi.findById(id!).then((res) => res.data),
    enabled: !!id,
  })
}
