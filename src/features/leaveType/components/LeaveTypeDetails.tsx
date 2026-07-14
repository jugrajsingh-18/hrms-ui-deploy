import { memo } from 'react'
import { LeavePolicyStatusBadge } from '@/features/leavePolicy/components/LeavePolicyStatusBadge'
import { useLeavePolicies } from '@/features/leavePolicy/hooks/useLeavePolicyQueries'
import { Button } from '@/shared/components/ui/button'
import { Pencil } from 'lucide-react'
import type { LeaveType } from '../types'

export type LeaveTypeDetailsProps = {
  leaveType: LeaveType
}

function formatPolicyDate(dateStr: string) {
  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return dateStr
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export const LeaveTypeDetails = memo(function LeaveTypeDetails({
  leaveType,
}: LeaveTypeDetailsProps) {
  const { data: policiesData, isLoading } = useLeavePolicies({
    leaveTypeId: leaveType.id,
    limit: 100,
  })

  const policies = policiesData?.data ?? []

  return (
    <section className="space-y-2">
      <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
        Linked policies
      </p>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading policies...</p>
      ) : policies.length === 0 ? (
        <p className="text-sm text-muted-foreground">No linked policies</p>
      ) : (
        policies.map((policy) => (
          <div
            key={policy.id}
            className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card p-3"
          >
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-foreground">{policy.name}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {formatPolicyDate(policy.effectiveFrom)} - {formatPolicyDate(policy.effectiveTo)}
                </p>
              </div>
              {policy.isActive ? <LeavePolicyStatusBadge status="Active" /> : null}
            </div>
            <Button variant="outline" size="icon-sm" aria-label={`Edit ${policy.name}`}>
              <Pencil className="size-3.5" />
            </Button>
          </div>
        ))
      )}
    </section>
  )
})
