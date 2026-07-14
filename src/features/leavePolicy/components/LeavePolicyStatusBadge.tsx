import { cn } from '@/shared/utils'
import type { LeavePolicyStatus } from '../types'

type LeavePolicyStatusBadgeProps = {
  status: LeavePolicyStatus
}

export function LeavePolicyStatusBadge({ status }: LeavePolicyStatusBadgeProps) {
  return (
    <span
      className={cn(
        'rounded-md px-2.5 py-1 text-xs font-bold',
        status === 'Active'
          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
          : 'bg-muted text-muted-foreground',
      )}
    >
      {status}
    </span>
  )
}
