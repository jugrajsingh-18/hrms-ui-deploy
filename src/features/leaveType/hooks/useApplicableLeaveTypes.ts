import { useQuery } from '@tanstack/react-query'
import { leaveTypesApi } from '../api/leaveTypes'

export const applicableLeaveTypeKeys = {
  all: ['applicable-leave-types'] as const,
  byUser: (userId: string) => ['applicable-leave-types', userId] as const,
}

export function useApplicableLeaveTypes(userId: string | undefined) {
  return useQuery({
    queryKey: applicableLeaveTypeKeys.byUser(userId!),
    queryFn: () => leaveTypesApi.findApplicable(userId!).then((res) => res.data),
    enabled: !!userId,
  })
}
