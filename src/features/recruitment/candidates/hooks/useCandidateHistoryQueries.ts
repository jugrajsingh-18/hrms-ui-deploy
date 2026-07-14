import { useQuery } from '@tanstack/react-query'
import { candidateHistoryApi } from '../api/candidateHistory'

export const candidateHistoryKeys = {
  all: ['candidate-history'] as const,
  list: (candidateId: string) => ['candidate-history', 'list', candidateId] as const,
}

export function useCandidateHistory(
  candidateId: string | undefined,
  enabled = true,
) {
  return useQuery({
    queryKey: candidateHistoryKeys.list(candidateId ?? ''),
    queryFn: () =>
      candidateHistoryApi
        .findAllByCandidateId(candidateId!, { sortBy: 'createdAt', sortOrder: 'DESC' })
        .then((response) => response.data),
    enabled: Boolean(candidateId) && enabled,
  })
}
