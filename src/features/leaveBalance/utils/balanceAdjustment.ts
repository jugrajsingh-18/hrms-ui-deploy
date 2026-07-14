export const roundLeaveDays = (value: number): number => Math.round(value * 10) / 10

export function computeRemainingDays(input: {
  allocatedDays: number
  carryForwardDays: number
  usedDays: number
}): number {
  return roundLeaveDays(
    input.allocatedDays + input.carryForwardDays - input.usedDays,
  )
}

export const formatPendingDays = (days: number): string => `${days}d`

export const formatRemainingLabel = (days: number): string => `${days}d left`
