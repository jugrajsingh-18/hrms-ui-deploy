import { ContentType, type ErrorResponseDto } from '@/api/hrmsApi'
import { hrmsApi } from '@/api/hrmsClient'

export type LeaveBalanceEmployeeDto = {
  id: string
  fullName: string
  employeeCode?: string
  departmentId?: string
}

export type LeaveBalanceLeaveTypeDto = {
  id: string
  name: string
  code: string
  colorHex?: string
}

export type LeaveBalancePolicyDto = {
  id: string
  name: string
  leaveTypeId: string
}

export type LeaveBalanceResponseDto = {
  id: string
  userId: string
  leavePolicyId: string
  year: number
  allocatedDays: number
  carryForwardDays: number
  usedDays: number
  remainingDays: number
  createdAt: string
  updatedAt?: string
  createdBy?: string
  updatedBy?: string
  employee?: LeaveBalanceEmployeeDto
  leaveType?: LeaveBalanceLeaveTypeDto
  leavePolicy?: LeaveBalancePolicyDto
}

export type EmployeeBalanceSummaryResponseDto = {
  userId: string
  fullName: string
  employeeCode?: string
  departmentId?: string
  year: number
  totalRemainingDays: number
  leaveTypeCount: number
}

export type PaginatedLeaveBalanceResponseDto = {
  data: LeaveBalanceResponseDto[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type PaginatedEmployeeBalanceSummaryResponseDto = {
  data: EmployeeBalanceSummaryResponseDto[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type ListLeaveBalancesQuery = {
  page?: number
  limit?: number
  search?: string
  userId?: string
  departmentId?: string
  leaveTypeId?: string
  leavePolicyId?: string
  year?: number
  hasRemainingBalance?: boolean
  groupBy?: 'employee'
  sortBy?:
    | 'allocatedDays'
    | 'carryForwardDays'
    | 'usedDays'
    | 'remainingDays'
    | 'year'
    | 'createdAt'
    | 'updatedAt'
    | 'totalRemainingDays'
    | 'fullName'
  sortOrder?: 'asc' | 'desc'
}

export type AllocateLeaveBalancePayload = {
  userId: string
  leavePolicyId: string
  year: number
  allocatedDays?: number
  reason?: string
}

export type AllocateUserLeaveBalancesPayload = {
  year: number
  leavePolicyIds?: string[]
}

export type AllocateUserLeaveBalancesSkippedPolicyDto = {
  leavePolicyId: string
  leavePolicyName?: string
  reason: string
}

export type AllocateUserLeaveBalancesResponseDto = {
  userId: string
  year: number
  totalPolicies: number
  allocated: number
  skipped: number
  created: LeaveBalanceResponseDto[]
  skippedPolicies: AllocateUserLeaveBalancesSkippedPolicyDto[]
  message: string
}

export type AdjustLeaveBalancePayload = {
  allocatedDays: number
  carryForwardDays: number
  usedDays: number
}

export type AdjustLeaveBalanceResponseDto = {
  balance: LeaveBalanceResponseDto
  previousRemainingDays: number
  newRemainingDays: number
}

export const leaveBalancesApi = {
  findAll: (query: ListLeaveBalancesQuery) =>
    hrmsApi.request<
      PaginatedLeaveBalanceResponseDto | PaginatedEmployeeBalanceSummaryResponseDto,
      ErrorResponseDto
    >({
      path: '/leave-balances',
      method: 'GET',
      secure: true,
      format: 'json',
      query,
    }),

  findById: (id: string) =>
    hrmsApi.request<LeaveBalanceResponseDto, ErrorResponseDto>({
      path: `/leave-balances/${id}`,
      method: 'GET',
      secure: true,
      format: 'json',
    }),

  findByUserId: (userId: string, query?: { year?: number }) =>
    hrmsApi.request<LeaveBalanceResponseDto[], ErrorResponseDto>({
      path: `/users/${userId}/leave-balances`,
      method: 'GET',
      secure: true,
      format: 'json',
      query,
    }),

  allocate: (data: AllocateLeaveBalancePayload) =>
    hrmsApi.request<LeaveBalanceResponseDto, ErrorResponseDto>({
      path: '/leave-balances/allocate',
      method: 'POST',
      secure: true,
      type: ContentType.Json,
      format: 'json',
      body: data,
    }),

  allocateAllForUser: (userId: string, data: AllocateUserLeaveBalancesPayload) =>
    hrmsApi.request<AllocateUserLeaveBalancesResponseDto, ErrorResponseDto>({
      path: `/users/${userId}/leave-balances/allocate`,
      method: 'POST',
      secure: true,
      type: ContentType.Json,
      format: 'json',
      body: data,
    }),

  adjust: (id: string, data: AdjustLeaveBalancePayload) =>
    hrmsApi.request<AdjustLeaveBalanceResponseDto, ErrorResponseDto>({
      path: `/leave-balances/${id}/adjust`,
      method: 'PATCH',
      secure: true,
      type: ContentType.Json,
      format: 'json',
      body: data,
    }),
}
