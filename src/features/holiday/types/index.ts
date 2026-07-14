export type HolidayTypeStatus = 'Active' | 'Inactive'

export type HolidayType = {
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

export type HolidayFormValues = {
  name: string
  date: string
  isOptional: boolean
  isActive: boolean
}

export type HolidayJob = {
  jobId: string
  targetYear: number
  source: 'Bulk Import' | 'Existing Year' | 'External Calendar API'
  status: 'Completed' | 'Failed'

  created: number
  updated: number
  skipped: number
  failed: number

  processedAt: string
}
