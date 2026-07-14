import { type ErrorResponseDto } from '@/api/hrmsApi'
import { hrmsApi } from '@/api/hrmsClient'

export type LeaveApplicationStatus = 'pending' | 'approved' | 'rejected' | 'cancelled'

export type LeaveApplicationEmployeeDto = {
  id: string
  fullName: string
  employeeCode?: string
  workEmail?: string
  departmentId?: string
}

export type LeaveApplicationLeaveTypeDto = {
  id: string
  name: string
  code: string
  colorHex?: string
}

export type LeaveApplicationPolicyDto = {
  id: string
  name: string
  isPaid: boolean
  leavePolicyRules: Record<string, unknown>[]
  leaveEligibilityRules: Record<string, unknown>
}

export type LeaveApplicationReviewerDto = {
  id: string
  fullName: string
  employeeCode?: string
}

export type LeaveApplicationResponseDto = {
  id: string
  userId: string
  leavePolicyId: string
  fromDate: string
  toDate: string
  isHalfDay: boolean
  halfDayType?: 'first_half' | 'second_half'
  numberOfDays: number
  reason: string
  documentUrl?: string
  leavePolicySnapshot: Record<string, unknown>
  status: LeaveApplicationStatus
  reviewedBy?: string
  reviewedAt?: string
  reviewerComments?: string
  cancellationReason?: string
  createdAt: string
  updatedAt?: string
  employee?: LeaveApplicationEmployeeDto
  leaveType?: LeaveApplicationLeaveTypeDto
  leavePolicy?: LeaveApplicationPolicyDto
  reviewer?: LeaveApplicationReviewerDto
}

export type LeaveApplicationStatusCounts = Record<LeaveApplicationStatus, number>

export type PaginatedLeaveApplicationsResponseDto = {
  data: LeaveApplicationResponseDto[]
  total: number
  page: number
  limit: number
  totalPages: number
  statusCounts: LeaveApplicationStatusCounts
}

export type ListLeaveApplicationsQuery = {
  page?: number
  limit?: number
  search?: string
  employeeId?: string
  departmentId?: string
  leaveTypeId?: string
  leavePolicyId?: string
  status?: LeaveApplicationStatus
  isHalfDay?: boolean
  leaveFrom?: string
  leaveTo?: string
  appliedFrom?: string
  appliedTo?: string
  reviewedBy?: string
  sortBy?:
    | 'createdAt'
    | 'updatedAt'
    | 'fromDate'
    | 'toDate'
    | 'numberOfDays'
    | 'status'
    | 'employeeName'
  sortOrder?: 'asc' | 'desc'
}

export type UpdateLeaveApplicationPayload = {
  leavePolicyId?: string
  fromDate?: string
  toDate?: string
  isHalfDay?: boolean
  halfDayType?: 'first_half' | 'second_half'
  reason?: string
  documentUrl?: string
}

export type CancelLeaveApplicationPayload = {
  cancellationReason?: string
}

export type ApproveLeaveApplicationPayload = {
  reviewerComments?: string
}

export type RejectLeaveApplicationPayload = {
  reviewerComments?: string
}

export type CreateLeaveApplicationPayload = {
  leavePolicyId: string
  fromDate: string
  toDate: string
  isHalfDay: boolean
  halfDayType?: 'first_half' | 'second_half'
  reason?: string
  documentUrl?: string
}

export const leaveApplicationsApi = {
  create: (data: CreateLeaveApplicationPayload) =>
    hrmsApi.request<LeaveApplicationResponseDto, ErrorResponseDto>({
      path: '/leave-applications',
      method: 'POST',
      secure: true,
      format: 'json',
      body: data,
    }),

  findAll: (query: ListLeaveApplicationsQuery) =>
    hrmsApi.request<PaginatedLeaveApplicationsResponseDto, ErrorResponseDto>({
      path: '/leave-applications',
      method: 'GET',
      secure: true,
      format: 'json',
      query,
    }),

  findById: (id: string) =>
    hrmsApi.request<LeaveApplicationResponseDto, ErrorResponseDto>({
      path: `/leave-applications/${id}`,
      method: 'GET',
      secure: true,
      format: 'json',
    }),

  update: (id: string, data: UpdateLeaveApplicationPayload) =>
    hrmsApi.request<LeaveApplicationResponseDto, ErrorResponseDto>({
      path: `/leave-applications/${id}`,
      method: 'PATCH',
      secure: true,
      format: 'json',
      body: data,
    }),

  cancel: (id: string, data?: CancelLeaveApplicationPayload) =>
    hrmsApi.request<LeaveApplicationResponseDto, ErrorResponseDto>({
      path: `/leave-applications/${id}/cancel`,
      method: 'POST',
      secure: true,
      format: 'json',
      body: data ?? {},
    }),

  approve: (id: string, data?: ApproveLeaveApplicationPayload) =>
    hrmsApi.request<LeaveApplicationResponseDto, ErrorResponseDto>({
      path: `/leave-applications/${id}/approve`,
      method: 'POST',
      secure: true,
      format: 'json',
      body: data ?? {},
    }),

  reject: (id: string, data?: RejectLeaveApplicationPayload) =>
    hrmsApi.request<LeaveApplicationResponseDto, ErrorResponseDto>({
      path: `/leave-applications/${id}/reject`,
      method: 'POST',
      secure: true,
      format: 'json',
      body: data ?? {},
    }),
}
