import { type ErrorResponseDto } from '@/api/hrmsApi'
import { hrmsApi } from '@/api/hrmsClient'

export type CandidateHistoryResponseDto = {
  id: string
  candidateId: string
  action: string
  oldValue?: string
  newValue?: string
  createdBy?: string
  createdByName?: string
  createdAt: string
  updatedBy?: string
  updatedByName?: string
  updatedAt: string
  deletedBy?: string
  deletedAt?: string
}

export type CandidateHistoryQuery = {
  action?: string
  createdBy?: string
  createdAt?: string
  sortBy?: 'createdAt'
  sortOrder?: 'ASC' | 'DESC'
}

export const candidateHistoryApi = {
  findAllByCandidateId: (candidateId: string, query?: CandidateHistoryQuery) =>
    hrmsApi.request<CandidateHistoryResponseDto[], ErrorResponseDto>({
      path: `/job-portal/candidates/${candidateId}/history`,
      method: 'GET',
      secure: true,
      format: 'json',
      query,
    }),
}
