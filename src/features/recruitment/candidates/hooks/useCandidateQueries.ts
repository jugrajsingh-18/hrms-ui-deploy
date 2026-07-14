import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { UserResponseDto } from '@/api/hrmsApi'
import { hrmsApi } from '@/api/hrmsClient'
import { boardsApi } from '../api/boards'
import { candidatesApi, type ListCandidatesQuery } from '../api/candidates'
import { jobOpeningsApi } from '../api/jobOpenings'

export const candidateKeys = {
  all: ['candidates'] as const,
  list: (query: ListCandidatesQuery) => ['candidates', 'list', query] as const,
  detail: (id: string) => ['candidates', 'detail', id] as const,
  boards: ['candidates', 'boards'] as const,
  boardAssignees: (boardId: string) => ['candidates', 'board-assignees', boardId] as const,
  jobOpenings: ['candidates', 'job-openings'] as const,
  users: ['candidates', 'users'] as const,
}

export function useCandidates(query: ListCandidatesQuery) {
  return useQuery({
    queryKey: candidateKeys.list(query),
    queryFn: () => candidatesApi.findAll(query).then((response) => response.data),
    placeholderData: keepPreviousData,
  })
}

export function useCandidate(id: string | undefined) {
  return useQuery({
    queryKey: candidateKeys.detail(id!),
    queryFn: () => candidatesApi.findById(id!).then((response) => response.data),
    enabled: Boolean(id),
  })
}

export function useCandidateJobOpenings() {
  return useQuery({
    queryKey: candidateKeys.jobOpenings,
    queryFn: () =>
      jobOpeningsApi
        .findAll({
          page: 1,
          limit: 100,
          isOpen: true,
          sortBy: 'name',
          sortOrder: 'ASC',
        })
        .then((response) => response.data),
  })
}

export function useCandidateBoards() {
  return useQuery({
    queryKey: candidateKeys.boards,
    queryFn: () =>
      boardsApi
        .findAll({
          page: 1,
          limit: 100,
          isEnabled: true,
          sortBy: 'name',
          sortOrder: 'ASC',
        })
        .then((response) => response.data),
  })
}

export function useBoardAssignees(boardId: string | undefined) {
  return useQuery({
    queryKey: candidateKeys.boardAssignees(boardId ?? ''),
    queryFn: () =>
      boardsApi
        .findAssignees(boardId!, {
          page: 1,
          limit: 100,
          sortBy: 'assignedAt',
          sortOrder: 'ASC',
        })
        .then((response) => response.data),
    enabled: Boolean(boardId),
  })
}

export function useCandidateUsers() {
  return useQuery({
    queryKey: candidateKeys.users,
    queryFn: async () => {
      const response = await hrmsApi.users.userControllerFindAll()
      const data = response.data as UserResponseDto[] | { items?: UserResponseDto[] } | null | undefined

      if (Array.isArray(data)) {
        return data
      }

      return Array.isArray(data?.items) ? data.items : []
    },
  })
}

export type CandidateUserDto = UserResponseDto
