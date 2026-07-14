import type { ApplicableLeaveTypeResponseDto } from '@/features/leaveType'
import type { LeaveBalanceResponseDto } from '@/features/leaveBalance/api/leaveBalances'

export type MergedLeaveBalanceCard = {
  leaveTypeId: string
  name: string
  code: string
  colorHex: string
  usedDays: number
  totalDays: number
  remainingDays: number
  policyId?: string
}

const DEFAULT_COLOR = '#64748b'

const roundDays = (value: number): number => Math.round(value * 100) / 100

export function mergeApplicableTypesWithBalances(
  applicableTypes: ApplicableLeaveTypeResponseDto[],
  balances: LeaveBalanceResponseDto[],
): MergedLeaveBalanceCard[] {
  return applicableTypes.map((leaveType) => {
    const balance = balances.find((item) => item.leaveType?.id === leaveType.leaveTypeId)
    const quotaDays = leaveType.applicablePolicies[0]?.leaveQuotaRule.days ?? 0

    const totalDays = roundDays(
      balance ? balance.allocatedDays + balance.carryForwardDays : quotaDays,
    )
    const remainingDays = roundDays(
      balance?.remainingDays ?? Math.max(0, totalDays),
    )
    const usedDays = roundDays(
      balance
        ? Math.max(0, totalDays - remainingDays)
        : 0,
    )

    return {
      leaveTypeId: leaveType.leaveTypeId,
      name: leaveType.name,
      code: leaveType.code,
      colorHex: leaveType.colorHex ?? DEFAULT_COLOR,
      usedDays,
      totalDays,
      remainingDays,
      policyId: leaveType.applicablePolicies[0]?.policyId,
    }
  })
}
