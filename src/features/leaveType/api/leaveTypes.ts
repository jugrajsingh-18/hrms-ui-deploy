import { ContentType, type ErrorResponseDto } from '@/api/hrmsApi'
import { hrmsApi } from '@/api/hrmsClient'

export type ApplicableLeavePolicyDto = {
  policyId: string
  policyName: string
  isPaid: boolean
  isHalfDayAllowed: boolean
  requiresDocument: boolean
  sandwichRule: boolean
  disableQuotaProration: boolean
  effectiveFrom: string
  effectiveTo: string
  leaveQuotaRule: {
    allocationType: 'YEARLY'
    days: number
  }
  leaveEligibilityRule: Record<string, unknown>
}

export type ApplicableLeaveTypeResponseDto = {
  leaveTypeId: string
  name: string
  code: string
  colorHex?: string
  isActive: boolean
  applicablePolicies: ApplicableLeavePolicyDto[]
}

export type LeaveTypeResponseDto = {
  id: string
  name: string
  code: string
  isActive: boolean
  colorHex?: string
  createdAt: string
  updatedAt?: string
  createdBy?: string
  updatedBy?: string
  createdByName?: string
  updatedByName?: string
}

export type PaginatedLeaveTypeResponseDto = {
  data: LeaveTypeResponseDto[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type ListLeaveTypesQuery = {
  page?: number
  limit?: number
  search?: string
  includeInactive?: boolean
  isActive?: boolean
  created?: string
  sortBy?: 'name' | 'code' | 'isActive' | 'createdAt' | 'updatedAt'
  sortOrder?: 'asc' | 'desc'
}

export type CreateLeaveTypePayload = {
  name: string
  code: string
  isActive?: boolean
  colorHex?: string
}

export type UpdateLeaveTypePayload = Partial<CreateLeaveTypePayload>

export const leaveTypesApi = {
  findAll: (query: ListLeaveTypesQuery) =>
    hrmsApi.request<PaginatedLeaveTypeResponseDto, ErrorResponseDto>({
      path: '/leave-types',
      method: 'GET',
      secure: true,
      format: 'json',
      query,
    }),

  findById: (id: string) =>
    hrmsApi.request<LeaveTypeResponseDto, ErrorResponseDto>({
      path: `/leave-types/${id}`,
      method: 'GET',
      secure: true,
      format: 'json',
    }),

  findApplicable: (userId: string) =>
    hrmsApi.request<ApplicableLeaveTypeResponseDto[], ErrorResponseDto>({
      path: `/leave-types/applicable/${userId}`,
      method: 'GET',
      secure: true,
      format: 'json',
    }),

  create: (data: CreateLeaveTypePayload) =>
    hrmsApi.request<LeaveTypeResponseDto, ErrorResponseDto>({
      path: '/leave-types',
      method: 'POST',
      secure: true,
      type: ContentType.Json,
      format: 'json',
      body: data,
    }),

  update: (id: string, data: UpdateLeaveTypePayload) =>
    hrmsApi.request<LeaveTypeResponseDto, ErrorResponseDto>({
      path: `/leave-types/${id}`,
      method: 'PATCH',
      secure: true,
      type: ContentType.Json,
      format: 'json',
      body: data,
    }),

  delete: (id: string) =>
    hrmsApi.request<void, ErrorResponseDto>({
      path: `/leave-types/${id}`,
      method: 'DELETE',
      secure: true,
    }),
}
