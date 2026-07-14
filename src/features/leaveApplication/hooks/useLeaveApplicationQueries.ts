import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { leaveApplicationsApi, type ListLeaveApplicationsQuery } from '../api/leaveApplications'

export const leaveApplicationKeys = {
  all: ['leave-applications'] as const,
  list: (query: ListLeaveApplicationsQuery) => ['leave-applications', 'list', query] as const,
  detail: (id: string) => ['leave-applications', 'detail', id] as const,
}

export function useLeaveApplications(query: ListLeaveApplicationsQuery) {
  return useQuery({
    queryKey: leaveApplicationKeys.list(query),
    queryFn: () => leaveApplicationsApi.findAll(query).then((res) => res.data),
    placeholderData: keepPreviousData,
  })
}

export function useLeaveApplication(id: string | undefined) {
  return useQuery({
    queryKey: leaveApplicationKeys.detail(id!),
    queryFn: () => leaveApplicationsApi.findById(id!).then((res) => res.data),
    enabled: !!id,
  })
}
