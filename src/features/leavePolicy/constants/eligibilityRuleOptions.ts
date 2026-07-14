import type { LeaveEligibilityRuleOperator } from '../api/leavePolicies'

export const GROUP_OPERATORS: LeaveEligibilityRuleOperator[] = ['AND', 'OR']

export const isGroupOperator = (op: LeaveEligibilityRuleOperator) => GROUP_OPERATORS.includes(op)

export const FIELD_OPTIONS: { value: string; label: string }[] = [
  { value: 'gender', label: 'Gender' },
  { value: 'marital_status', label: 'Marital Status' },
  { value: 'employment_type', label: 'Employment Type' },
  { value: 'employment_status', label: 'Employment Status' },
  { value: 'department', label: 'Department' },
  { value: 'grade', label: 'Grade' },
  { value: 'experience_months', label: 'Experience (months)' },
]

export const OPERATOR_OPTIONS: { value: LeaveEligibilityRuleOperator; label: string }[] = [
  { value: 'eq', label: 'Equals' },
  { value: 'neq', label: 'Not equals' },
  { value: 'in', label: 'In' },
  { value: 'not_in', label: 'Not in' },
  { value: 'gte', label: 'Greater or equal' },
  { value: 'lte', label: 'Less or equal' },
]

// Short, read-only phrasing used when rendering a saved rule as a sentence,
// e.g. "Employment Type is Full-time".
export const OPERATOR_PHRASES: Record<string, string> = {
  eq: 'is',
  neq: 'is not',
  in: 'is one of',
  not_in: 'is not one of',
  gte: 'is at least',
  lte: 'is at most',
}

export const fieldLabel = (field: string | undefined): string =>
  FIELD_OPTIONS.find((f) => f.value === field)?.label ?? field ?? 'Field'

export const formatEligibilityValue = (value: unknown): string => {
  if (Array.isArray(value)) return value.join(', ')
  if (value == null || value === '') return '—'
  return String(value)
}
