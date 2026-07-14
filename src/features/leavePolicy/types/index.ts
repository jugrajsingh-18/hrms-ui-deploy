import type { LeaveEligibilityRuleDto, LeavePolicyRuleSlabDto } from '../api/leavePolicies'

export type LeavePolicyStatus = 'Active' | 'Inactive'

export type LeavePolicy = {
  id: string
  name: string
  leaveTypeId: string
  leaveTypeName: string
  leaveTypeCode: string
  leaveTypeColor: string
  effectiveFrom: string
  effectiveTo: string
  carryForwardDate: string
  isPaid: boolean
  isHalfDayAllowed: boolean
  sandwichRule: boolean
  disableQuotaProration: boolean
  requiresDocument: boolean
  minNoticeDays: number
  benefitMinServiceMonths?: number | null
  status: LeavePolicyStatus
  rawQuotaRules?: LeavePolicyRuleSlabDto[]
  rawEligibilityRule?: LeaveEligibilityRuleDto | null
  createdAt: string
  createdBy: string
  updatedAt: string
  updatedBy: string
}
