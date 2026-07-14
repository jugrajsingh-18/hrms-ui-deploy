import { ContentType, type ErrorResponseDto } from '@/api/hrmsApi'
import { hrmsApi } from '@/api/hrmsClient'

export type LeavePolicyLeaveTypeDto = {
  id: string
  name: string
  code: string
  colorHex?: string
  isActive: boolean
}

// Backend persists/returns rule slabs with snake_case keys (LeavePolicyRuleSlabDto).
export type LeavePolicyRuleSlabDto = {
  min_experience_months: number
  max_experience_months: number
  annual_quota: number
  carry_forward_max: number
}

export type LeaveEligibilityRuleOperator =
  | 'AND'
  | 'OR'
  | 'eq'
  | 'neq'
  | 'in'
  | 'not_in'
  | 'gte'
  | 'lte'

export type LeaveEligibilityRuleDto = {
  operator: LeaveEligibilityRuleOperator
  field?: string
  value?: string | number | string[]
  rules?: LeaveEligibilityRuleDto[]
}

export type LeavePolicyResponseDto = {
  id: string
  leaveTypeId: string
  name: string
  effectiveFrom: string
  effectiveTo: string
  carryForwardDate: string
  isPaid: boolean
  isHalfDayAllowed: boolean
  sandwichRule: boolean
  disableQuotaProration: boolean
  requiresDocument: boolean
  minNoticeDays: number
  benefitMinServiceMonths?: number | null
  ruleLogic?: object | null
  leaveQuotaRule?: LeavePolicyRuleSlabDto[]
  leaveEligibilityRule?: LeaveEligibilityRuleDto | null
  leavePolicyRules?: LeavePolicyRuleSlabDto[]
  leaveEligibilityRules?: LeaveEligibilityRuleDto | null
  isActive: boolean
  createdAt: string
  updatedAt: string
  leaveType?: LeavePolicyLeaveTypeDto
  createdBy?: string
  createdByName?: string
  updatedBy?: string
  updatedByName?: string
}

export type PaginatedLeavePolicyResponseDto = {
  data: LeavePolicyResponseDto[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type ListLeavePoliciesQuery = {
  page?: number
  limit?: number
  search?: string
  leaveTypeId?: string
  isActive?: boolean
  isPaid?: boolean
  isHalfDayAllowed?: boolean
  sandwichRule?: boolean
  requiresDocument?: boolean
  effectiveFrom?: string
  effectiveTo?: string
  sortBy?: 'name' | 'effectiveFrom' | 'effectiveTo' | 'minNoticeDays' | 'createdAt' | 'updatedAt'
  sortOrder?: 'ASC' | 'DESC'
}

export type CreateLeavePolicyPayload = {
  leaveTypeId: string
  name: string
  effectiveFrom: string
  effectiveTo: string
  carryForwardDate: string
  isPaid: boolean
  isHalfDayAllowed: boolean
  sandwichRule: boolean
  disableQuotaProration: boolean
  requiresDocument: boolean
  minNoticeDays: number
  benefitMinServiceMonths?: number
  leavePolicyRules: LeavePolicyRuleSlabDto[]
  leaveEligibilityRules?: LeaveEligibilityRuleDto | null
  isActive?: boolean
}

export type UpdateLeavePolicyPayload = Partial<CreateLeavePolicyPayload>

export type UpdateLeavePolicyStatusPayload = {
  isActive: boolean
}

export type ApplyLeavePolicySkippedEmployeeDto = {
  userId: string
  leaveBalanceId: string
  reason: string
}

export type ApplyLeavePolicyResponseDto = {
  leavePolicyId: string
  year: number
  totalAssigned: number
  updated: number
  skipped: number
  skippedEmployees: ApplyLeavePolicySkippedEmployeeDto[]
  message: string
}

export type ApplyLeavePolicyPayload = {
  year?: number
}

export const leavePoliciesApi = {
  findAll: (query: ListLeavePoliciesQuery) =>
    hrmsApi.request<PaginatedLeavePolicyResponseDto, ErrorResponseDto>({
      path: '/leave-policies',
      method: 'GET',
      secure: true,
      format: 'json',
      query,
    }),

  findById: (id: string) =>
    hrmsApi.request<LeavePolicyResponseDto, ErrorResponseDto>({
      path: `/leave-policies/${id}`,
      method: 'GET',
      secure: true,
      format: 'json',
    }),

  create: (data: CreateLeavePolicyPayload) =>
    hrmsApi.request<LeavePolicyResponseDto, ErrorResponseDto>({
      path: '/leave-policies',
      method: 'POST',
      secure: true,
      type: ContentType.Json,
      format: 'json',
      body: data,
    }),

  update: (id: string, data: UpdateLeavePolicyPayload) =>
    hrmsApi.request<LeavePolicyResponseDto, ErrorResponseDto>({
      path: `/leave-policies/${id}`,
      method: 'PATCH',
      secure: true,
      type: ContentType.Json,
      format: 'json',
      body: data,
    }),

  delete: (id: string) =>
    hrmsApi.request<void, ErrorResponseDto>({
      path: `/leave-policies/${id}`,
      method: 'DELETE',
      secure: true,
    }),

  updateStatus: (id: string, data: UpdateLeavePolicyStatusPayload) =>
    hrmsApi.request<LeavePolicyResponseDto, ErrorResponseDto>({
      path: `/leave-policies/${id}/status`,
      method: 'PATCH',
      secure: true,
      type: ContentType.Json,
      format: 'json',
      body: data,
    }),

  applyToEmployees: (id: string, data: ApplyLeavePolicyPayload) =>
    hrmsApi.request<ApplyLeavePolicyResponseDto, ErrorResponseDto>({
      path: `/leave-policies/${id}/apply`,
      method: 'POST',
      secure: true,
      type: ContentType.Json,
      format: 'json',
      body: data,
    }),
}
