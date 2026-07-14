import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { jobOpeningApi, type ListJobOpeningsQuery } from '../api/jobOpening'

export const jobOpeningKeys = {
  all: ['job-openings'] as const,
  list: (query: ListJobOpeningsQuery) => ['job-openings', 'list', query] as const,
  detail: (id: string) => ['job-openings', 'detail', id] as const,
}

export function useJobOpenings(query: ListJobOpeningsQuery) {
  return useQuery({
    queryKey: jobOpeningKeys.list(query),
    queryFn: () => jobOpeningApi.findAll(query).then((res) => res.data),
    placeholderData: keepPreviousData,
  })
}

export function useJobOpening(id: string | undefined) {
  return useQuery({
    queryKey: jobOpeningKeys.detail(id!),
    queryFn: () => jobOpeningApi.findById(id!).then((res) => res.data),
    enabled: !!id,
  })
}