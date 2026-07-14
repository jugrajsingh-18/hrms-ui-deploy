import { memo } from 'react'
import { useFormContext } from 'react-hook-form'
import { Button } from '@/shared/components/ui/button'
import { Field, FieldLabel } from '@/shared/components/ui/field'
import { Input } from '@/shared/components/ui/input'
import { Trash2 } from 'lucide-react'
import type { LeavePolicyFormValues } from '../schemas/leavePolicyForm.schema'

export type LeavePolicyRuleSlabFormProps = {
  index: number
  onRemove: () => void
  canRemove: boolean
}

export const LeavePolicyRuleSlabForm = memo(function LeavePolicyRuleSlabForm({
  index,
  onRemove,
  canRemove,
}: LeavePolicyRuleSlabFormProps) {
  const { register, formState: { errors } } = useFormContext<LeavePolicyFormValues>()
  const slabErrors = errors.ruleSlabs?.[index]

  return (
    <div className="relative rounded-lg border border-border bg-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
          Slab #{index + 1}
        </span>
        {canRemove && (
          <Button variant="destructive" size="icon-xs" type="button" onClick={onRemove}>
            <Trash2 className="size-3" />
          </Button>
        )}
      </div>

      <div className="grid grid-cols-4 gap-x-4 gap-y-3">
        <Field className="gap-1.5">
          <FieldLabel className="text-xs font-medium">Min Experience (months)</FieldLabel>
          <Input
            type="number"
            min={0}
            className="h-9"
            {...register(`ruleSlabs.${index}.minExperienceMonths`, { valueAsNumber: true })}
          />
          {slabErrors?.minExperienceMonths && (
            <p className="text-xs text-destructive">{slabErrors.minExperienceMonths.message}</p>
          )}
        </Field>

        <Field className="gap-1.5">
          <FieldLabel className="text-xs font-medium">Max Experience (months)</FieldLabel>
          <Input
            type="number"
            min={1}
            className="h-9"
            {...register(`ruleSlabs.${index}.maxExperienceMonths`, { valueAsNumber: true })}
          />
          {slabErrors?.maxExperienceMonths && (
            <p className="text-xs text-destructive">{slabErrors.maxExperienceMonths.message}</p>
          )}
        </Field>

        <Field className="gap-1.5">
          <FieldLabel className="text-xs font-medium">Annual Quota (days)</FieldLabel>
          <Input
            type="number"
            min={1}
            className="h-9"
            {...register(`ruleSlabs.${index}.annualQuota`, { valueAsNumber: true })}
          />
          {slabErrors?.annualQuota && (
            <p className="text-xs text-destructive">{slabErrors.annualQuota.message}</p>
          )}
        </Field>

        <Field className="gap-1.5">
          <FieldLabel className="text-xs font-medium">Carry Forward Max (days)</FieldLabel>
          <Input
            type="number"
            min={0}
            className="h-9"
            {...register(`ruleSlabs.${index}.carryForwardMax`, { valueAsNumber: true })}
          />
          {slabErrors?.carryForwardMax && (
            <p className="text-xs text-destructive">{slabErrors.carryForwardMax.message}</p>
          )}
        </Field>
      </div>
    </div>
  )
})
