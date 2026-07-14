import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { leavePoliciesApi, type ListLeavePoliciesQuery } from '../api/leavePolicies'

export const leavePolicyKeys = {
  all: ['leave-policies'] as const,
  list: (query: ListLeavePoliciesQuery) => ['leave-policies', 'list', query] as const,
  detail: (id: string) => ['leave-policies', 'detail', id] as const,
}

export function useLeavePolicies(query: ListLeavePoliciesQuery) {
  return useQuery({
    queryKey: leavePolicyKeys.list(query),
    queryFn: () => leavePoliciesApi.findAll(query).then((res) => res.data),
    placeholderData: keepPreviousData,
  })
}

export function useLeavePolicy(id: string | undefined) {
  return useQuery({
    queryKey: leavePolicyKeys.detail(id!),
    queryFn: () => leavePoliciesApi.findById(id!).then((res) => res.data),
    enabled: !!id,
  })
}
