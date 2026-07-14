import { z } from 'zod'

export const ruleSlabSchema = z
  .object({
    minExperienceMonths: z.number().int().min(0, 'Min must be 0 or more'),
    maxExperienceMonths: z.number().int().min(1, 'Max must be at least 1'),
    annualQuota: z.number().int().min(1, 'Quota must be at least 1'),
    carryForwardMax: z.number().int().min(0, 'Carry forward must be 0 or more'),
  })
  .refine((data) => data.maxExperienceMonths > data.minExperienceMonths, {
    message: 'Max must be greater than Min',
    path: ['maxExperienceMonths'],
  })

export type RuleSlabFormValues = z.infer<typeof ruleSlabSchema>

export const eligibilityRuleSchema: z.ZodType<unknown> = z.lazy(() =>
  z
    .object({
      operator: z.enum(['AND', 'OR', 'eq', 'neq', 'in', 'not_in', 'gte', 'lte']),
      field: z.string().optional(),
      value: z.union([z.string(), z.number(), z.array(z.string())]).optional(),
      rules: z.array(eligibilityRuleSchema).optional(),
    })
    .superRefine((data, ctx) => {
      if (data.operator === 'AND' || data.operator === 'OR') {
        if (!data.rules || data.rules.length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Group operators require at least one rule',
            path: ['rules'],
          })
        }
        return
      }
      if (!data.field) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Field is required', path: ['field'] })
      }
      if (data.operator === 'in' || data.operator === 'not_in') {
        if (!Array.isArray(data.value) || data.value.length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'At least one value is required',
            path: ['value'],
          })
        }
      } else if (data.value === undefined || data.value === '') {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Value is required', path: ['value'] })
      }
    }),
)

export type EligibilityRuleFormValues = z.infer<typeof eligibilityRuleSchema>

export const leavePolicyFormSchema = z
  .object({
    leaveTypeId: z.string().min(1, 'Leave type is required'),
    name: z.string().trim().min(1, 'Name is required'),
    effectiveFrom: z.string().min(1, 'Effective from date is required'),
    effectiveTo: z.string().min(1, 'Effective to date is required'),
    carryForwardDate: z.string().min(1, 'Carry forward date is required'),
    isPaid: z.boolean(),
    isHalfDayAllowed: z.boolean(),
    sandwichRule: z.boolean(),
    disableQuotaProration: z.boolean(),
    requiresDocument: z.boolean(),
    minNoticeDays: z.number().int().min(0, 'Min notice days must be 0 or more'),
    benefitMinServiceMonths: z.number().int().min(0, 'Must be 0 or more').optional(),
    isActive: z.boolean(),
    ruleSlabs: z.array(ruleSlabSchema).min(1, 'At least one rule slab is required'),
    eligibilityRules: eligibilityRuleSchema.optional().nullable(),
  })
  .superRefine((data, ctx) => {
    const from = data.effectiveFrom ? new Date(data.effectiveFrom).getTime() : NaN
    const to = data.effectiveTo ? new Date(data.effectiveTo).getTime() : NaN
    const carryForward = data.carryForwardDate ? new Date(data.carryForwardDate).getTime() : NaN

    if (!Number.isNaN(from) && !Number.isNaN(to) && to < from) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Effective to date must be on or after effective from date',
        path: ['effectiveTo'],
      })
    }

    if (!Number.isNaN(carryForward) && !Number.isNaN(from) && !Number.isNaN(to)) {
      if (carryForward < from || carryForward > to) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Carry forward date must fall within the policy period',
          path: ['carryForwardDate'],
        })
      }
    }
  })

export type LeavePolicyFormValues = z.infer<typeof leavePolicyFormSchema>

export const initialRuleSlab: RuleSlabFormValues = {
  minExperienceMonths: 0,
  maxExperienceMonths: 12,
  annualQuota: 10,
  carryForwardMax: 0,
}

export const initialEligibilityRule = {
  operator: 'AND' as const,
  rules: [{ operator: 'eq' as const, field: '', value: '' }],
}

export const initialLeavePolicyForm: LeavePolicyFormValues = {
  leaveTypeId: '',
  name: '',
  effectiveFrom: '',
  effectiveTo: '',
  carryForwardDate: '',
  isPaid: true,
  isHalfDayAllowed: false,
  sandwichRule: false,
  disableQuotaProration: false,
  requiresDocument: false,
  minNoticeDays: 0,
  benefitMinServiceMonths: undefined,
  isActive: true,
  ruleSlabs: [initialRuleSlab],
  eligibilityRules: undefined,
}

export const LEAVE_POLICY_FORM_ID = 'leave-policy-form'
