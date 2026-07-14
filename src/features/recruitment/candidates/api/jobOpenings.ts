import type { ErrorResponseDto } from '@/api/hrmsApi'
import { hrmsApi } from '@/api/hrmsClient'

export type JobOpeningResponseDto = {
  id: string
  name: string
  description: string
  isOpen: boolean
  createdAt: string
  updatedAt: string
  createdBy?: string
  createdByName?: string
  updatedBy?: string
  updatedByName?: string
  deletedBy?: string
  deletedByName?: string
}

export type JobOpeningListResponseDto = {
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
  createdFrom?: string
  createdTo?: string
  sortBy?: 'name' | 'isOpen' | 'createdAt' | 'updatedAt'
  sortOrder?: 'ASC' | 'DESC'
}

export const jobOpeningsApi = {
  findAll: (query: ListJobOpeningsQuery) =>
    hrmsApi.request<JobOpeningListResponseDto, ErrorResponseDto>({
      path: '/job-portal/job-opening',
      method: 'GET',
      secure: true,
      format: 'json',
      query,
    }),
}
