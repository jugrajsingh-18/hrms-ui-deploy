import { ContentType, type ErrorResponseDto } from '@/api/hrmsApi'
import { hrmsApi } from '@/api/hrmsClient'

export type BoardResponseDto = {
  id: string
  name: string
  isEnabled: boolean
  assignedCandidateCount: number
  createdAt: string
  updatedAt: string
  deletedAt: string | null
  createdBy?: string
  createdByName?: string
  updatedBy?: string
  updatedByName?: string
  deletedBy?: string
  deletedByName?: string
  assignees?: BoardAssigneeListItemDto[]
  boardtotalassigneecount?: number
  boardsecureassigneetotalcount?: number
}

export type BoardListResponseDto = {
  items: BoardResponseDto[]
  total: number
  page: number
  limit: number
  totalPages: number
  boardenabledcount: number
  boardassignedcandiates: number
}

export type BoardQuery = {
  page?: number
  limit?: number
  search?: string
  isEnabled?: boolean
  hasSecureAccess?: boolean
  sortBy?: 'name' | 'assignedCandidateCount' | 'isEnabled' | 'createdAt' | 'updatedAt'
  sortOrder?: 'ASC' | 'DESC'
}

export type CreateBoardPayload = {
  name: string
  isEnabled: boolean
}

export type UpdateBoardPayload = Partial<CreateBoardPayload>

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
  items: BoardAssigneeListItemDto[]
  total: number
  page: number
  limit: number
  totalPages: number
  boardtotalassigneecount: number
  boardsecureassigneetotalcount: number
}

export type BoardAssigneeQuery = {
  page?: number
  limit?: number
  search?: string
  hasSecureAccess?: boolean
  sortBy?: 'userName' | 'assignedAt' | 'hasSecureAccess'
  sortOrder?: 'ASC' | 'DESC'
}

export type AssignBoardAssigneePayload = {
  userId: string
  hasSecureAccess: boolean
}

export type AssignBoardAssigneesResponseDto = {
  assigned: Array<{
    boardId: string
    userId: string
    hasSecureAccess: boolean
    assignedAt: string
    assignedBy: string
  }>
  skipped?: Array<{
    userId: string
    reason: string
  }>
}

export type UserListItemDto = {
  id: string
  workEmail: string
  username?: string
  employeeCode?: string
  firstName: string
  lastName: string
  fullName: string
  isSuperAdmin: boolean
  employmentStatus?: string
}

export type UserListResponseDto = {
  items: UserListItemDto[]
  total: number
  limit: number
  offset: number
}

export type UserQuery = {
  search?: string
  employmentStatus?: string
  isSuperAdmin?: boolean
  sortBy?: 'createdAt' | 'updatedAt' | 'firstName' | 'lastName' | 'workEmail' | 'employeeCode'
  sortOrder?: 'ASC' | 'DESC'
  limit?: number
  offset?: number
}

export const recruitmentBoardsApi = {
  findAll: (query: BoardQuery) =>
    hrmsApi.request<BoardListResponseDto, ErrorResponseDto>({
      path: '/job-portal/boards',
      method: 'GET',
      secure: true,
      format: 'json',
      query,
    }),

  findById: (id: string) =>
    hrmsApi.request<BoardResponseDto, ErrorResponseDto>({
      path: `/job-portal/boards/${id}`,
      method: 'GET',
      secure: true,
      format: 'json',
    }),

  create: (body: CreateBoardPayload) =>
    hrmsApi.request<BoardResponseDto, ErrorResponseDto>({
      path: '/job-portal/boards',
      method: 'POST',
      secure: true,
      type: ContentType.Json,
      format: 'json',
      body,
    }),

  update: (id: string, body: UpdateBoardPayload) =>
    hrmsApi.request<BoardResponseDto, ErrorResponseDto>({
      path: `/job-portal/boards/${id}`,
      method: 'PATCH',
      secure: true,
      type: ContentType.Json,
      format: 'json',
      body,
    }),

  delete: (id: string) =>
    hrmsApi.request<null, ErrorResponseDto>({
      path: `/job-portal/boards/${id}`,
      method: 'DELETE',
      secure: true,
      format: 'json',
    }),

  findAssignees: (boardId: string, query: BoardAssigneeQuery) =>
    hrmsApi.request<BoardAssigneeListResponseDto, ErrorResponseDto>({
      path: `/job-portal/boards/${boardId}/assignees`,
      method: 'GET',
      secure: true,
      format: 'json',
      query,
    }),

  assignAssignees: (boardId: string, assignees: AssignBoardAssigneePayload[]) =>
    hrmsApi.request<AssignBoardAssigneesResponseDto, ErrorResponseDto>({
      path: `/job-portal/boards/${boardId}/assignees`,
      method: 'POST',
      secure: true,
      type: ContentType.Json,
      format: 'json',
      body: { assignees },
    }),

  updateAssignee: (boardId: string, userId: string, hasSecureAccess: boolean) =>
    hrmsApi.request<BoardAssigneeListItemDto, ErrorResponseDto>({
      path: `/job-portal/boards/${boardId}/assignees/${userId}`,
      method: 'PATCH',
      secure: true,
      type: ContentType.Json,
      format: 'json',
      body: { hasSecureAccess },
    }),

  removeAssignee: (boardId: string, userId: string) =>
    hrmsApi.request<null, ErrorResponseDto>({
      path: `/job-portal/boards/${boardId}/assignees/${userId}`,
      method: 'DELETE',
      secure: true,
      format: 'json',
    }),

  findUsers: (query: UserQuery) =>
    hrmsApi.request<UserListResponseDto, ErrorResponseDto>({
      path: '/users',
      method: 'GET',
      secure: true,
      format: 'json',
      query,
    }),
}
