import type { ErrorResponseDto } from '@/api/hrmsApi'
import { hrmsApi } from '@/api/hrmsClient'

export type BoardResponseDto = {
  id: string
  name: string
  isEnabled: boolean
  assignedCandidateCount: number
  createdAt: string
  updatedAt: string
  deletedAt?: string | null
  createdBy?: string
  createdByName?: string
  updatedBy?: string
  updatedByName?: string
  deletedBy?: string
  deletedByName?: string
}

export type BoardListResponseDto = {
  items: BoardResponseDto[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type ListBoardsQuery = {
  page?: number
  limit?: number
  search?: string
  isEnabled?: boolean
  sortBy?: 'name' | 'assignedCandidateCount' | 'createdAt' | 'updatedAt'
  sortOrder?: 'ASC' | 'DESC'
}

export type BoardAssigneeListItemDto = {
  boardId: string
  userId: string
  userName: string
  workEmail: string
  employeeCode?: string
  hasSecureAccess: boolean
  assignedAt: string
  assignedBy: string
  assignedByName?: string
}

export type BoardAssigneeListResponseDto = {
  message: string
  items: BoardAssigneeListItemDto[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type ListBoardAssigneesQuery = {
  page?: number
  limit?: number
  search?: string
  sortBy?: 'assignedAt' | 'hasSecureAccess'
  sortOrder?: 'ASC' | 'DESC'
}

export const boardsApi = {
  findAll: (query: ListBoardsQuery) =>
    hrmsApi.request<BoardListResponseDto, ErrorResponseDto>({
      path: '/job-portal/boards',
      method: 'GET',
      secure: true,
      format: 'json',
      query,
    }),

  findAssignees: (boardId: string, query: ListBoardAssigneesQuery) =>
    hrmsApi.request<BoardAssigneeListResponseDto, ErrorResponseDto>({
      path: `/job-portal/boards/${boardId}/assignees`,
      method: 'GET',
      secure: true,
      format: 'json',
      query,
    }),
}
