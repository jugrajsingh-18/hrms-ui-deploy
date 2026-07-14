import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { leaveTypesApi, type ListLeaveTypesQuery } from '../api/leaveTypes'

export const leaveTypeKeys = {
  all: ['leave-types'] as const,
  list: (query: ListLeaveTypesQuery) => ['leave-types', 'list', query] as const,
  detail: (id: string) => ['leave-types', 'detail', id] as const,
}

export function useLeaveTypes(query: ListLeaveTypesQuery) {
  return useQuery({
    queryKey: leaveTypeKeys.list(query),
    queryFn: () => leaveTypesApi.findAll(query).then((res) => res.data),
    placeholderData: keepPreviousData,
  })
}

export function useLeaveType(id: string | undefined) {
  return useQuery({
    queryKey: leaveTypeKeys.detail(id!),
    queryFn: () => leaveTypesApi.findById(id!).then((res) => res.data),
    enabled: !!id,
  })
}
