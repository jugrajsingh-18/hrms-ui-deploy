import { memo } from 'react'
import { Umbrella } from 'lucide-react'
import { cn } from '@/shared/utils'
import type { LeavePolicy } from '../types'
import { LeavePolicyStatusBadge } from './LeavePolicyStatusBadge'
import { LeavePolicyEligibilityRuleView } from './LeavePolicyEligibilityRuleView'

export type LeavePolicyDetailsProps = {
  policy: LeavePolicy
}

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return dateStr
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10.5px] font-bold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-sm font-bold text-foreground">{value}</p>
    </div>
  )
}

function RuleToggleRow({ label, enabled }: { label: string; enabled: boolean }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border bg-card px-3.5 py-3">
      <span className="text-sm font-semibold text-foreground">{label}</span>
      <span
        className={cn(
          'rounded-md px-2 py-0.5 text-xs font-bold',
          enabled
            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
            : 'bg-muted text-muted-foreground',
        )}
      >
        {enabled ? 'Enabled' : 'Disabled'}
      </span>
    </div>
  )
}

export const LeavePolicyDetails = memo(function LeavePolicyDetails({
  policy,
}: LeavePolicyDetailsProps) {
  const quotaRules = (policy.rawQuotaRules ?? []).map((r) => ({
    minExperienceMonths: r.min_experience_months,
    maxExperienceMonths: r.max_experience_months,
    annualQuota: r.annual_quota,
    carryForwardMax: r.carry_forward_max,
  }))

  return (
    <div className="space-y-6">
      <section className="flex items-start justify-between gap-4 rounded-xl border border-border bg-card p-4">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-500 text-white">
            <Umbrella className="size-5" />
          </span>
          <div className="min-w-0">
            <h3 className="break-all text-base font-bold leading-snug text-foreground">
              {policy.name}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {policy.leaveTypeCode} · {formatDate(policy.effectiveFrom)} –{' '}
              {formatDate(policy.effectiveTo)}
            </p>
          </div>
        </div>
        <LeavePolicyStatusBadge status={policy.status} />
      </section>

      <section className="grid grid-cols-2 gap-x-6 gap-y-4">
        <InfoItem label="Leave Type" value={policy.leaveTypeName} />
        <InfoItem
          label="Min. Service Required for Eligibility"
          value={
            policy.benefitMinServiceMonths != null
              ? `${policy.benefitMinServiceMonths} months`
              : 'No minimum'
          }
        />
        <InfoItem label="Effective From" value={formatDate(policy.effectiveFrom)} />
        <InfoItem label="Effective To" value={formatDate(policy.effectiveTo)} />
        <InfoItem label="Carry Forward Date" value={formatDate(policy.carryForwardDate)} />
        <InfoItem label="Status" value={policy.status === 'Active' ? 'Active' : 'Inactive'} />
        <InfoItem label="Min Notice Days" value={String(policy.minNoticeDays)} />
      </section>

      <section>
        <h4 className="mb-3 text-[10.5px] font-bold uppercase tracking-wide text-muted-foreground">
          Policy Rules
        </h4>
        <div className="grid grid-cols-2 gap-3">
          <RuleToggleRow label="Paid Leave" enabled={policy.isPaid} />
          <RuleToggleRow label="Half Day Allowed" enabled={policy.isHalfDayAllowed} />
          <RuleToggleRow label="Document Required" enabled={policy.requiresDocument} />
          <RuleToggleRow label="Sandwich Rule" enabled={policy.sandwichRule} />
          <RuleToggleRow
            label="Disable Quota Proration"
            enabled={policy.disableQuotaProration}
          />
        </div>
      </section>

      <section>
        <h4 className="mb-3 text-[10.5px] font-bold uppercase tracking-wide text-muted-foreground">
          Experience-based Quota
        </h4>
        {quotaRules.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">
            No quota rules defined.
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-left">
                  <th className="px-3.5 py-2 text-[10.5px] font-bold uppercase tracking-wide text-muted-foreground">
                    Experience
                  </th>
                  <th className="px-3.5 py-2 text-[10.5px] font-bold uppercase tracking-wide text-muted-foreground">
                    Annual Quota
                  </th>
                  <th className="px-3.5 py-2 text-[10.5px] font-bold uppercase tracking-wide text-muted-foreground">
                    Carry Forward
                  </th>
                </tr>
              </thead>
              <tbody>
                {quotaRules.map((rule, index) => (
                  <tr
                    key={index}
                    className={index < quotaRules.length - 1 ? 'border-b border-border' : ''}
                  >
                    <td className="px-3.5 py-2.5 font-bold text-foreground">
                      {rule.minExperienceMonths}–{rule.maxExperienceMonths} months
                    </td>
                    <td className="px-3.5 py-2.5 text-muted-foreground">{rule.annualQuota} days</td>
                    <td className="px-3.5 py-2.5 text-muted-foreground">
                      {rule.carryForwardMax} days
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h4 className="mb-3 text-[10.5px] font-bold uppercase tracking-wide text-muted-foreground">
          Eligibility Rules
        </h4>
        <LeavePolicyEligibilityRuleView rule={policy.rawEligibilityRule} />
      </section>
    </div>
  )
})
