import { ContentType, type ErrorResponseDto } from '@/api/hrmsApi'
import { hrmsApi } from '@/api/hrmsClient'

export type CandidateCommentResponseDto = {
  id: string
  candidateId: string
  comment: string
  createdBy?: string
  createdByName?: string
  createdAt: string
  updatedBy?: string
  updatedByName?: string
  updatedAt: string
}

export type CandidateCommentQuery = {
  createdBy?: string
  createdAt?: string
}

export type CreateCandidateCommentPayload = {
  comment: string
}

export type UpdateCandidateCommentPayload = {
  comment: string
}

export const candidateCommentsApi = {
  findAll: (candidateId: string, query?: CandidateCommentQuery) =>
    hrmsApi.request<CandidateCommentResponseDto[], ErrorResponseDto>({
      path: `/job-portal/candidates/${candidateId}/comments`,
      method: 'GET',
      secure: true,
      format: 'json',
      query,
    }),

  create: (candidateId: string, payload: CreateCandidateCommentPayload) =>
    hrmsApi.request<CandidateCommentResponseDto, ErrorResponseDto>({
      path: `/job-portal/candidates/${candidateId}/comments`,
      method: 'POST',
      secure: true,
      type: ContentType.Json,
      body: payload,
      format: 'json',
    }),

  update: (candidateId: string, commentId: string, payload: UpdateCandidateCommentPayload) =>
    hrmsApi.request<CandidateCommentResponseDto, ErrorResponseDto>({
      path: `/job-portal/candidates/${candidateId}/comments/${commentId}`,
      method: 'PATCH',
      secure: true,
      type: ContentType.Json,
      body: payload,
      format: 'json',
    }),
}
