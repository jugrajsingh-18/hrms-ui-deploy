import { memo, useCallback, useEffect } from 'react'
import { Controller, useFieldArray, useFormContext, useWatch } from 'react-hook-form'
import { Button } from '@/shared/components/ui/button'
import { Field, FieldLabel } from '@/shared/components/ui/field'
import { NativeSelect, NativeSelectOption } from '@/shared/components/ui/native-select'
import { Input } from '@/shared/components/ui/input'
import { Plus, Trash2 } from 'lucide-react'
import { cn } from '@/shared/utils'
import type { LeavePolicyFormValues } from '../schemas/leavePolicyForm.schema'
import type { LeaveEligibilityRuleOperator as Operator } from '../api/leavePolicies'
import { FIELD_OPTIONS, OPERATOR_OPTIONS, isGroupOperator } from '../constants/eligibilityRuleOptions'

const newLeafRule = () => ({ operator: 'eq' as Operator, field: '', value: '', rules: undefined })
const newGroupRule = () => ({ operator: 'AND' as Operator, field: undefined, value: undefined, rules: [newLeafRule()] })

type EligibilityRuleNodeProps = {
  path: string
  depth: number
  onRemove?: () => void
}

const EligibilityRuleNode = memo(function EligibilityRuleNode({
  path,
  depth,
  onRemove,
}: EligibilityRuleNodeProps) {
  const { control, register, setValue } = useFormContext<LeavePolicyFormValues>()
  const operator = useWatch({ control, name: `${path}.operator` as any }) as Operator | undefined
  const isGroup = isGroupOperator(operator ?? 'eq')
  const isMultiValue = operator === 'in' || operator === 'not_in'
  const value = useWatch({ control, name: `${path}.value` as any })

  const { fields, append, remove } = useFieldArray({
    control,
    name: `${path}.rules` as any,
  })

  const addCondition = useCallback(() => append(newLeafRule() as any), [append])
  const addGroup = useCallback(() => append(newGroupRule() as any), [append])

  // The value field is a free-text input for scalar operators but an array
  // for `in`/`not_in` (backend requires a list). Reset it when the operator
  // switches between these two shapes so stale scalar/array data isn't sent.
  useEffect(() => {
    if (isGroup) return
    if (isMultiValue && !Array.isArray(value)) {
      setValue(`${path}.value` as any, [] as any, { shouldValidate: true })
    } else if (!isMultiValue && Array.isArray(value)) {
      setValue(`${path}.value` as any, '' as any, { shouldValidate: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isGroup, isMultiValue])

  const setOperator = useCallback(
    (nextOp: Operator) => {
      const wasGroup = isGroupOperator(operator ?? 'eq')
      const willBeGroup = isGroupOperator(nextOp)
      setValue(`${path}.operator` as any, nextOp as any, { shouldValidate: true, shouldDirty: true })
      if (wasGroup === willBeGroup) return
      if (willBeGroup) {
        setValue(`${path}.field` as any, undefined as any)
        setValue(`${path}.value` as any, undefined as any)
        setValue(`${path}.rules` as any, [newLeafRule()] as any, { shouldValidate: true })
      } else {
        setValue(`${path}.rules` as any, undefined as any)
        setValue(`${path}.field` as any, '' as any)
        setValue(`${path}.value` as any, '' as any, { shouldValidate: true })
      }
    },
    [operator, path, setValue],
  )

  if (isGroup) {
    const accentClass = operator === 'AND' ? 'border-blue-500' : 'border-violet-500'
    return (
      <div
        className={cn(
          'rounded-lg border border-border p-3',
          depth % 2 ? 'bg-muted/40' : 'bg-card',
        )}
      >
        <div className="mb-2.5 flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-md border border-border p-0.5">
            <button
              type="button"
              onClick={() => setOperator('AND')}
              className={cn(
                'rounded px-2.5 py-1 text-xs font-bold transition-colors',
                operator === 'AND'
                  ? 'bg-blue-500 text-white'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              AND
            </button>
            <button
              type="button"
              onClick={() => setOperator('OR')}
              className={cn(
                'rounded px-2.5 py-1 text-xs font-bold transition-colors',
                operator === 'OR'
                  ? 'bg-violet-500 text-white'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              OR
            </button>
          </div>
          <span className="text-xs text-muted-foreground">
            Match <span className="font-bold text-foreground">{operator === 'AND' ? 'all' : 'any'}</span> of:
          </span>
          <div className="ml-auto flex items-center gap-1.5">
            <Button variant="outline" size="sm" type="button" onClick={addCondition}>
              <Plus className="size-3" />
              Condition
            </Button>
            <Button variant="outline" size="sm" type="button" onClick={addGroup}>
              <Plus className="size-3" />
              Group
            </Button>
            {onRemove && (
              <Button variant="destructive" size="icon-xs" type="button" onClick={onRemove}>
                <Trash2 className="size-3" />
              </Button>
            )}
          </div>
        </div>

        <div className={cn('space-y-2 border-l-2 pl-3', accentClass)}>
          {fields.length === 0 && (
            <p className="py-1 text-xs text-muted-foreground">
              Empty — add a condition or group.
            </p>
          )}
          {fields.map((field, index) => (
            <EligibilityRuleNode
              key={field.id}
              path={`${path}.rules.${index}`}
              depth={depth + 1}
              onRemove={() => remove(index)}
            />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Field className="gap-1.5 min-w-[150px]">
        <NativeSelect className="h-9" {...register(`${path}.field` as any)}>
          <NativeSelectOption value="">Select field</NativeSelectOption>
          {FIELD_OPTIONS.map((f) => (
            <NativeSelectOption key={f.value} value={f.value}>
              {f.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </Field>

      <Field className="gap-1.5 min-w-[130px]">
        <NativeSelect className="h-9" {...register(`${path}.operator` as any)}>
          {OPERATOR_OPTIONS.map((o) => (
            <NativeSelectOption key={o.value} value={o.value}>
              {o.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </Field>

      <Field className="gap-1.5 min-w-[130px] flex-1">
        {isMultiValue ? (
          <Controller
            control={control}
            name={`${path}.value` as any}
            render={({ field }) => (
              <Input
                className="h-9"
                placeholder="value1, value2, ..."
                value={Array.isArray(field.value) ? field.value.join(', ') : ''}
                onChange={(e) =>
                  field.onChange(
                    e.target.value
                      .split(',')
                      .map((v) => v.trim())
                      .filter(Boolean),
                  )
                }
              />
            )}
          />
        ) : (
          <Input className="h-9" placeholder="value" {...register(`${path}.value` as any)} />
        )}
      </Field>

      {onRemove && (
        <Button variant="ghost" size="icon-xs" type="button" onClick={onRemove} className="shrink-0">
          <Trash2 className="size-3" />
        </Button>
      )}
    </div>
  )
})

type LeavePolicyEligibilityRuleFormProps = {
  parentPath: string
}

export const LeavePolicyEligibilityRuleForm = memo(function LeavePolicyEligibilityRuleForm({
  parentPath,
}: LeavePolicyEligibilityRuleFormProps) {
  return <EligibilityRuleNode path={parentPath} depth={0} />
})

export const EligibilityRulesJsonPreview = memo(function EligibilityRulesJsonPreview({
  parentPath,
}: LeavePolicyEligibilityRuleFormProps) {
  const { control } = useFormContext<LeavePolicyFormValues>()
  const value = useWatch({ control, name: parentPath as any })

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <FieldLabel className="text-[10.5px] font-bold uppercase tracking-wide text-muted-foreground">
          Generated JSON · eligibility_rules
        </FieldLabel>
        <span className="text-[11px] text-muted-foreground">live preview</span>
      </div>
      <pre className="overflow-x-auto rounded-lg bg-[#0B1220] p-3.5 font-mono text-[11.5px] leading-relaxed text-[#E2E8F0]">
        {JSON.stringify(value, null, 2)}
      </pre>
    </div>
  )
})
