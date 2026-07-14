import { memo } from 'react'
import { cn } from '@/shared/utils'
import type { LeaveEligibilityRuleDto } from '../api/leavePolicies'
import { OPERATOR_PHRASES, fieldLabel, formatEligibilityValue, isGroupOperator } from '../constants/eligibilityRuleOptions'

type RuleNodeProps = {
  node: LeaveEligibilityRuleDto
  depth: number
}

const RuleNode = memo(function RuleNode({ node, depth }: RuleNodeProps) {
  if (isGroupOperator(node.operator)) {
    const accentClass = node.operator === 'AND' ? 'border-blue-500' : 'border-violet-500'
    const badgeClass =
      node.operator === 'AND'
        ? 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
        : 'bg-violet-500/15 text-violet-700 dark:text-violet-300'

    return (
      <div className={cn('flex gap-3', depth > 0 && 'mt-2 border-l-2 pl-3', depth > 0 && accentClass)}>
        <span className={cn('h-fit shrink-0 rounded-md px-2 py-1 text-xs font-bold', badgeClass)}>
          {node.operator}
        </span>
        <div className="flex-1 space-y-1.5">
          {(node.rules ?? []).map((child, index) => (
            <RuleNode key={index} node={child} depth={depth + 1} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <p className="text-sm text-foreground">
      <span className="font-bold">{fieldLabel(node.field)}</span>{' '}
      <span className="text-muted-foreground">{OPERATOR_PHRASES[node.operator] ?? node.operator}</span>{' '}
      <span className="font-bold">{formatEligibilityValue(node.value)}</span>
    </p>
  )
})

export type LeavePolicyEligibilityRuleViewProps = {
  rule: LeaveEligibilityRuleDto | null | undefined
}

export const LeavePolicyEligibilityRuleView = memo(function LeavePolicyEligibilityRuleView({
  rule,
}: LeavePolicyEligibilityRuleViewProps) {
  if (!rule || !isGroupOperator(rule.operator) || !rule.rules || rule.rules.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">
        No eligibility rules defined. Policy applies to all employees.
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-border bg-card p-3.5">
      <RuleNode node={rule} depth={0} />
    </div>
  )
})
