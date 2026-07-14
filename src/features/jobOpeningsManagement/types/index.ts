export type JobOpeningTypeStatus = true | false

export type JobOpeningType = {
  id: string
  name: string
  description: string
  isOpen: JobOpeningTypeStatus
  createdAt: string
  createdBy: string
  updatedAt: string
  updatedBy: string
}
