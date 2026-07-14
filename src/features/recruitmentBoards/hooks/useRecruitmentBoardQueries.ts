import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  recruitmentBoardsApi,
  type BoardAssigneeQuery,
  type BoardQuery,
  type UserQuery,
} from '../api/recruitmentBoards'

export const recruitmentBoardKeys = {
  all: ['recruitment-boards'] as const,
  lists: () => [...recruitmentBoardKeys.all, 'list'] as const,
  list: (query: BoardQuery) => [...recruitmentBoardKeys.lists(), query] as const,
  detail: (id: string) => [...recruitmentBoardKeys.all, 'detail', id] as const,
  assignees: (boardId: string, query: BoardAssigneeQuery) =>
    [...recruitmentBoardKeys.all, 'assignees', boardId, query] as const,
  users: (query: UserQuery) => ['users', 'recruitment-board-picker', query] as const,
}

export function useRecruitmentBoards(query: BoardQuery) {
  return useQuery({
    queryKey: recruitmentBoardKeys.list(query),
    queryFn: () => recruitmentBoardsApi.findAll(query).then((res) => res.data),
    placeholderData: keepPreviousData,
  })
}

export function useRecruitmentBoard(id: string | undefined) {
  return useQuery({
    queryKey: recruitmentBoardKeys.detail(id!),
    queryFn: () => recruitmentBoardsApi.findById(id!).then((res) => res.data),
    enabled: Boolean(id),
  })
}

export function useBoardAssignees(boardId: string | undefined, query: BoardAssigneeQuery) {
  return useQuery({
    queryKey: recruitmentBoardKeys.assignees(boardId ?? '', query),
    queryFn: () => recruitmentBoardsApi.findAssignees(boardId!, query).then((res) => res.data),
    enabled: Boolean(boardId),
    placeholderData: keepPreviousData,
  })
}

export function useRecruitmentUsers(query: UserQuery, enabled = true) {
  return useQuery({
    queryKey: recruitmentBoardKeys.users(query),
    queryFn: () => recruitmentBoardsApi.findUsers(query).then((res) => res.data),
    enabled,
    placeholderData: keepPreviousData,
  })
}
