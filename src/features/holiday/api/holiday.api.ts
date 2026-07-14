import { ContentType, type ErrorResponseDto } from '@/api/hrmsApi'
import { hrmsApi } from '@/api/hrmsClient'

export type HolidayResponseDto = {
  id: string
  name: string
  holidayDate: string
  year: number
  isOptional: boolean
  isActive: boolean
  isCalendarSynced: boolean
  createdAt: string
  updatedAt: string
  createdBy?: string
  updatedBy?: string
  creatorName?: string
  updaterName?: string
}

export type PaginatedHolidayResponseDto = {
  items: HolidayResponseDto[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type HolidayCalendarResponseDto = HolidayResponseDto[]

export type ListHolidaysQuery = {
  page?: number
  limit?: number
  search?: string
  year?: number
  isOptional?: boolean
  isActive?: boolean
  dateFrom?: string
  dateTo?: string
  sortBy?: 'name' | 'holidayDate' | 'year' | 'isOptional' | 'isActive' | 'createdAt' | 'updatedAt'
  sortOrder?: 'ASC' | 'DESC'
}

export type CreateHolidayPayload = {
  name: string
  holidayDate: string
  year: number
  isOptional: boolean
  isActive?: boolean
}

export type UpdateHolidayPayload = Partial<CreateHolidayPayload>

export type BulkCreateHolidayPayload = {
  holidays: {
    name: string
    holidayDate: string
    isOptional?: boolean
    isActive?: boolean
  }[]
}

export type BulkUpdateHolidayStatusPayload = {
  holidayIds: string[]
  isActive: boolean
}

export type BulkDeleteHolidayPayload = {
  ids: string[]
}

export type BulkHolidayResponseDto = {
  summary: {
    totalReceived: number
    totalCreated: number
    totalSkipped: number
    totalFailed: number
  }

  created: HolidayResponseDto[]
  skipped: unknown[]
  failed: unknown[]
}

export type DuplicateHolidayPayload = {
  sourceYear: number
  targetYear: number
  overwriteExisting: boolean
  fetchFromCalendarApi: boolean
  countryCode?: string
}

export type HolidaySkipFailDto = {
  holiday: string
  reason: string
}

export type DuplicateHolidayDetailsDto = {
  created: HolidayResponseDto[]
  updated: HolidayResponseDto[]
  skipped: HolidaySkipFailDto[]
  failed: HolidaySkipFailDto[]
}

export type DuplicateHolidayResponseDto = {
  message: string

  createdCount: number
  updatedCount: number
  skippedCount: number
  failedCount: number

  details: DuplicateHolidayDetailsDto
}

//API END POINTS
export const holidaysApi = {
  findAll: (query: ListHolidaysQuery) =>
    hrmsApi.request<PaginatedHolidayResponseDto, ErrorResponseDto>({
      path: '/holidays',
      method: 'GET',
      secure: true,
      format: 'json',
      query,
    }),

  findById: (id: string) =>
    hrmsApi.request<HolidayResponseDto, ErrorResponseDto>({
      path: `/holidays/${id}`,
      method: 'GET',
      secure: true,
      format: 'json',
    }),

  create: (data: CreateHolidayPayload) =>
    hrmsApi.request<HolidayResponseDto, ErrorResponseDto>({
      path: '/holidays',
      method: 'POST',
      secure: true,
      type: ContentType.Json,
      format: 'json',
      body: data,
    }),

  bulkCreate: (data: BulkCreateHolidayPayload) =>
    hrmsApi.request<BulkHolidayResponseDto, ErrorResponseDto>({
      path: '/holidays/bulk',
      method: 'POST',
      secure: true,
      type: ContentType.Json,
      format: 'json',
      body: data,
    }),

  duplicateYear: (data: DuplicateHolidayPayload) =>
    hrmsApi.request<DuplicateHolidayResponseDto, ErrorResponseDto>({
      path: '/holidays/duplicate-year',
      method: 'POST',
      secure: true,
      type: ContentType.Json,
      format: 'json',
      body: data,
    }),

  getCalendar: (year: number) =>
    hrmsApi.request<HolidayCalendarResponseDto, ErrorResponseDto>({
      path: `/holidays/calendar/${year}`,
      method: 'GET',
      secure: true,
      format: 'json',
    }),

  update: (id: string, data: UpdateHolidayPayload) =>
    hrmsApi.request<HolidayResponseDto, ErrorResponseDto>({
      path: `/holidays/${id}`,
      method: 'PATCH',
      secure: true,
      type: ContentType.Json,
      format: 'json',
      body: data,
    }),

  delete: (id: string) =>
    hrmsApi.request<void, ErrorResponseDto>({
      path: `/holidays/${id}`,
      method: 'DELETE',
      secure: true,
    }),

  bulkUpdateStatus: (data: BulkUpdateHolidayStatusPayload) =>
    hrmsApi.request({
      path: '/holidays/bulk/status',
      method: 'PATCH',
      secure: true,
      type: ContentType.Json,
      format: 'json',
      body: data,
    }),

  bulkDelete: (data: BulkDeleteHolidayPayload) =>
    hrmsApi.request({
      path: '/holidays/bulk',
      method: 'DELETE',
      secure: true,
      type: ContentType.Json,
      format: 'json',
      body: { holidayIds: data.ids },
    }),
}
