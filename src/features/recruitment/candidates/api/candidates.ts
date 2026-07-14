import { ContentType, type ErrorResponseDto } from '@/api/hrmsApi'
import { hrmsApi } from '@/api/hrmsClient'
import type { CandidateStatus, CandidateSubStatus } from '../constants/candidateStatus'

export type CandidateNamedReferenceDto = {
  id: string
  name?: string
}

export type CandidateResponseDto = {
  id: string
  name: string
  email: string
  contact: string
  candidateAppliedFor?: string
  candidateAppliedForName?: string
  leadSource: string
  experience: string
  filePath?: string
  currentJobLocation?: string
  noticePeriod?: string
  currentOrganization?: string
  currentCTC?: string
  expectedCTC?: string
  previousPosition?: string
  refName?: string
  status?: CandidateStatus
  subStatus?: CandidateSubStatus
  additionalInfo?: string
  boards?: CandidateNamedReferenceDto[]
  assignees: CandidateNamedReferenceDto[]
  candidateAccess: CandidateNamedReferenceDto[]
  createdAt: string
  updatedAt: string
  createdBy?: string
  createdByName?: string
  updatedBy?: string
  updatedByName?: string
  deletedBy?: string
  deletedByName?: string
}

export type CandidateDetailResponseDto = CandidateResponseDto & {
  commentsCount?: number
  latestHistory?: unknown
}

export type CandidateListResponseDto = {
  items: CandidateResponseDto[]
  total: number
  candidateCountForBoard?: number
  page: number
  limit: number
  totalPages: number
}

export type CandidateSortBy =
  | 'name'
  | 'email'
  | 'experience'
  | 'currentCTC'
  | 'expectedCTC'
  | 'status'
  | 'createdAt'
  | 'updatedAt'

export type CandidateSortOrder = 'ASC' | 'DESC'

export type ListCandidatesQuery = {
  page?: number
  limit?: number
  search?: string
  status?: CandidateStatus
  subStatus?: CandidateSubStatus
  candidateAppliedFor?: string
  leadSource?: string
  experienceMin?: number
  experienceMax?: number
  currentJobLocation?: string
  previousPosition?: string
  assignedUserId?: string
  boardId?: string
  candidateAccessUserId?: string
  createdFrom?: string
  createdTo?: string
  sortBy?: CandidateSortBy
  sortOrder?: CandidateSortOrder
}

export type CreateCandidatePayload = {
  name: string
  email: string
  contact: string
  candidateAppliedFor?: string
  leadSource?: string
  experience: string
  currentJobLocation?: string
  noticePeriod?: string
  currentOrganization?: string
  currentCTC?: string
  expectedCTC?: string
  previousPosition?: string
  refName?: string
  additionalInfo?: string
  assigneeIds?: string[]
  candidateAccessUserIds?: string[]
  boardId?: string
  boardIds?: string[]
  file: File
}

export type UpdateCandidatePayload = {
  name?: string
  email?: string
  contact?: string
  candidateAppliedFor?: string | null
  leadSource?: string | null
  experience?: string
  filePath?: string | null
  currentJobLocation?: string | null
  noticePeriod?: string | null
  currentOrganization?: string | null
  currentCTC?: string | null
  expectedCTC?: string | null
  previousPosition?: string | null
  refName?: string | null
  status?: CandidateStatus | null
  subStatus?: CandidateSubStatus | null
  additionalInfo?: string | null
  candidateAccessUserIds?: string[] | null
  candidateAccess?: string[] | null
  file?: File | null
}

export type UpdateCandidateAssigneesPayload = {
  boardId?: string
  userIds?: string[]
}

export type CandidateAssignmentResponseDto = {
  candidateId: string
  candidateName?: string
  boardId: string
  boardName?: string
  userId: string
  userName?: string
  assignedAt: string
  assignedBy: string
  assignedByName?: string
}

export type UpdateCandidateAssigneesResponseDto = {
  assignments: CandidateAssignmentResponseDto[]
}

export type CandidateSecureAccessResponseDto = {
  candidateId: string
  user: CandidateNamedReferenceDto
  grantedAt: string
  grantedBy: string
  grantedByName?: string
}

function appendFormDataValue(formData: FormData, key: string, value: unknown) {
  if (value === undefined || value === null) {
    return
  }

  if (Array.isArray(value)) {
    formData.append(key, JSON.stringify(value))
    return
  }

  formData.append(key, String(value))
}

function toCreateCandidateFormData(payload: CreateCandidatePayload): FormData {
  const formData = new FormData()

  appendFormDataValue(formData, 'name', payload.name)
  appendFormDataValue(formData, 'email', payload.email)
  appendFormDataValue(formData, 'contact', payload.contact)
  appendFormDataValue(formData, 'candidateAppliedFor', payload.candidateAppliedFor)
  appendFormDataValue(formData, 'leadSource', payload.leadSource)
  appendFormDataValue(formData, 'experience', payload.experience)
  appendFormDataValue(formData, 'currentJobLocation', payload.currentJobLocation)
  appendFormDataValue(formData, 'noticePeriod', payload.noticePeriod)
  appendFormDataValue(formData, 'currentOrganization', payload.currentOrganization)
  appendFormDataValue(formData, 'currentCTC', payload.currentCTC)
  appendFormDataValue(formData, 'expectedCTC', payload.expectedCTC)
  appendFormDataValue(formData, 'previousPosition', payload.previousPosition)
  appendFormDataValue(formData, 'refName', payload.refName)
  appendFormDataValue(formData, 'additionalInfo', payload.additionalInfo)
  appendFormDataValue(formData, 'assigneeIds', payload.assigneeIds)
  appendFormDataValue(formData, 'candidateAccessUserIds', payload.candidateAccessUserIds)
  appendFormDataValue(formData, 'boardId', payload.boardId)
  appendFormDataValue(formData, 'boardIds', payload.boardIds)
  formData.append('file', payload.file)

  return formData
}

function toUpdateCandidateFormData(payload: UpdateCandidatePayload): FormData {
  const formData = new FormData()

  appendFormDataValue(formData, 'name', payload.name)
  appendFormDataValue(formData, 'email', payload.email)
  appendFormDataValue(formData, 'contact', payload.contact)
  appendFormDataValue(formData, 'candidateAppliedFor', payload.candidateAppliedFor)
  appendFormDataValue(formData, 'leadSource', payload.leadSource)
  appendFormDataValue(formData, 'experience', payload.experience)
  appendFormDataValue(formData, 'filePath', payload.filePath)
  appendFormDataValue(formData, 'currentJobLocation', payload.currentJobLocation)
  appendFormDataValue(formData, 'noticePeriod', payload.noticePeriod)
  appendFormDataValue(formData, 'currentOrganization', payload.currentOrganization)
  appendFormDataValue(formData, 'currentCTC', payload.currentCTC)
  appendFormDataValue(formData, 'expectedCTC', payload.expectedCTC)
  appendFormDataValue(formData, 'previousPosition', payload.previousPosition)
  appendFormDataValue(formData, 'refName', payload.refName)
  appendFormDataValue(formData, 'status', payload.status)
  appendFormDataValue(formData, 'subStatus', payload.subStatus)
  appendFormDataValue(formData, 'additionalInfo', payload.additionalInfo)
  appendFormDataValue(formData, 'candidateAccessUserIds', payload.candidateAccessUserIds)
  appendFormDataValue(formData, 'candidateAccess', payload.candidateAccess)

  if (payload.file) {
    formData.append('file', payload.file)
  }

  return formData
}

function withoutEmptyFile(payload: UpdateCandidatePayload): Omit<UpdateCandidatePayload, 'file'> {
  const rest = { ...payload }
  delete rest.file
  return rest
}

export const candidatesApi = {
  findAll: (query: ListCandidatesQuery) =>
    hrmsApi.request<CandidateListResponseDto, ErrorResponseDto>({
      path: '/job-portal/candidates',
      method: 'GET',
      secure: true,
      format: 'json',
      query,
    }),

  findById: (id: string) =>
    hrmsApi.request<CandidateDetailResponseDto, ErrorResponseDto>({
      path: `/job-portal/candidates/${id}`,
      method: 'GET',
      secure: true,
      format: 'json',
    }),

  create: (payload: CreateCandidatePayload) =>
    hrmsApi.request<CandidateResponseDto, ErrorResponseDto>({
      path: '/job-portal/candidates',
      method: 'POST',
      secure: true,
      type: ContentType.FormData,
      body: toCreateCandidateFormData(payload),
      format: 'json',
    }),

  update: (id: string, payload: UpdateCandidatePayload) => {
    const isMultipart = payload.file instanceof File
    const body = isMultipart ? toUpdateCandidateFormData(payload) : withoutEmptyFile(payload)

    return hrmsApi.request<CandidateResponseDto, ErrorResponseDto>({
      path: `/job-portal/candidates/${id}`,
      method: 'PATCH',
      secure: true,
      type: isMultipart ? ContentType.FormData : ContentType.Json,
      body,
      format: 'json',
    })
  },

  delete: (id: string) =>
    hrmsApi.request<null, ErrorResponseDto>({
      path: `/job-portal/candidates/${id}`,
      method: 'DELETE',
      secure: true,
      format: 'json',
    }),

  getResume: (id: string) =>
    hrmsApi.request<Blob, ErrorResponseDto>({
      path: `/job-portal/candidates/${id}/resume`,
      method: 'GET',
      secure: true,
      format: 'blob',
    }),

  updateAssignees: (candidateId: string, payload: UpdateCandidateAssigneesPayload) =>
    hrmsApi.request<UpdateCandidateAssigneesResponseDto, ErrorResponseDto>({
      path: `/job-portal/candidates/${candidateId}/assignees`,
      method: 'PATCH',
      secure: true,
      type: ContentType.Json,
      body: payload,
      format: 'json',
    }),

  grantSecureAccess: (candidateId: string, userIds: string[]) =>
    hrmsApi.request<CandidateSecureAccessResponseDto[], ErrorResponseDto>({
      path: `/job-portal/candidates/${candidateId}/secure-access`,
      method: 'POST',
      secure: true,
      type: ContentType.Json,
      body: { userIds },
      format: 'json',
    }),

  replaceSecureAccess: (candidateId: string, userIds: string[]) =>
    hrmsApi.request<CandidateSecureAccessResponseDto[], ErrorResponseDto>({
      path: `/job-portal/candidates/${candidateId}/secure-access`,
      method: 'PATCH',
      secure: true,
      type: ContentType.Json,
      body: { userIds },
      format: 'json',
    }),
}
