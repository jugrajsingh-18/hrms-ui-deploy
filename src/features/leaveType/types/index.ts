export type LeaveTypeStatus = 'Active' | 'Inactive'

export type LeaveType = {
  id: string
  name: string
  code: string
  status: LeaveTypeStatus
  createdAt: string
  createdBy: string
  updatedAt: string
  updatedBy: string
  color: string
}
