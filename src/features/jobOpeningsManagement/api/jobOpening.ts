import { ContentType, type ErrorResponseDto } from '@/api/hrmsApi'
import { hrmsApi } from '@/api/hrmsClient'

export type JobOpeningResponseDto = {
  id: string
  name: string
  description: string
  isOpen: boolean
  createdAt: string
  updatedAt?: string
  createdBy?: string
  updatedBy?: string
  createdByName?: string
  updatedByName?: string
}

export type PaginatedJobOpeningResponseDto = {
  items: JobOpeningResponseDto[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type ListJobOpeningsQuery = {
  page?: number
  limit?: number
  search?: string
  isOpen?: boolean
  created?: string
  sortBy?: 'name' | 'isOpen'
  sortOrder?: 'asc' | 'desc'
}

export type CreateJobOpeningPayload = {
  name: string
  description: string
  isOpen?: boolean
}

export type UpdateJobOpeningPayload = Partial<CreateJobOpeningPayload>

export const jobOpeningApi = {
  findAll: (query: ListJobOpeningsQuery) =>
    hrmsApi.request<PaginatedJobOpeningResponseDto, ErrorResponseDto>({
      path: '/job-portal/job-opening',
      method: 'GET',
      secure: true,
      format: 'json',
      query,
    }),

  findById: (id: string) =>
    hrmsApi.request<JobOpeningResponseDto, ErrorResponseDto>({
      path: `/job-portal/job-opening/${id}`,
      method: 'GET',
      secure: true,
      format: 'json',
    }),

  create: (data: CreateJobOpeningPayload) =>
    hrmsApi.request<JobOpeningResponseDto, ErrorResponseDto>({
      path: '/job-portal/job-opening',
      method: 'POST',
      secure: true,
      type: ContentType.Json,
      format: 'json',
      body: data,
    }),

  update: (id: string, data: UpdateJobOpeningPayload) =>
    hrmsApi.request<JobOpeningResponseDto, ErrorResponseDto>({
      path: `/job-portal/job-opening/${id}`,
      method: 'PATCH',
      secure: true,
      type: ContentType.Json,
      format: 'json',
      body: data,
    }),

  delete: (id: string) =>
    hrmsApi.request<void, ErrorResponseDto>({
      path: `/job-portal/job-opening/${id}`,
      method: 'DELETE',
      secure: true,
    }),
}