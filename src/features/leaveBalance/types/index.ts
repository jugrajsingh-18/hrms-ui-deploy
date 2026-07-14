export type EmployeeBalanceSummary = {
  userId: string
  fullName: string
  employeeCode?: string
  departmentId?: string
  year: number
  totalRemainingDays: number
  leaveTypeCount: number
  initials: string
}

export type LeaveBalanceDetail = {
  id: string
  leaveTypeName: string
  leaveTypeCode: string
  leaveTypeColor: string
  policyName: string
  allocatedDays: number
  carryForwardDays: number
  usedDays: number
  pendingDays: number
  remainingDays: number
  remainingLabel: string
}

export type EmployeeBalanceDrawerData = {
  userId: string
  fullName: string
  employeeCode?: string
  departmentId?: string
  year: number
  totalRemainingDays: number
  leaveTypeCountLabel: string
  balances: LeaveBalanceDetail[]
  initials: string
}

export const formatRemainingDays = (days: number): string => `${days}d left`

export const getInitials = (fullName: string): string => {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase()
}
