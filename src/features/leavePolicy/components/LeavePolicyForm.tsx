import { memo, useEffect, useMemo } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Controller,
  useFieldArray,
  useForm,
  useFormContext,
  useWatch,
  FormProvider,
} from 'react-hook-form'
import { Input } from '@/shared/components/ui/input'
import { Field, FieldLabel } from '@/shared/components/ui/field'
import { Switch } from '@/shared/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select'
import { Button } from '@/shared/components/ui/button'
import { Separator } from '@/shared/components/ui/separator'
import { Plus, Info } from 'lucide-react'
import { cn } from '@/shared/utils'
import { useLeaveTypes } from '@/features/leaveType'
import { LeavePolicyRuleSlabForm } from './LeavePolicyRuleSlabForm'
import {
  LeavePolicyEligibilityRuleForm,
  EligibilityRulesJsonPreview,
} from './LeavePolicyEligibilityRuleForm'
import {
  initialEligibilityRule,
  initialLeavePolicyForm,
  initialRuleSlab,
  leavePolicyFormSchema,
  LEAVE_POLICY_FORM_ID,
  type LeavePolicyFormValues,
} from '../schemas/leavePolicyForm.schema'

function RuleSlabsPreview() {
  const { control } = useFormContext<LeavePolicyFormValues>()
  const slabs = useWatch({ control, name: 'ruleSlabs' }) ?? []

  if (slabs.length === 0) return null

  return (
    <div className="mt-3 rounded-lg border border-border bg-card p-3">
      <p className="mb-2 text-[10.5px] font-bold uppercase tracking-wide text-muted-foreground">
        Visual Preview
      </p>
      <div className="space-y-1.5">
        {slabs.map((slab, i) => (
          <div
            key={i}
            className={cn(
              'flex items-center gap-2.5 rounded-md px-2.5 py-1.5',
              i % 2 ? 'bg-background' : 'bg-card',
            )}
          >
            <span className="min-w-[130px] text-xs font-bold text-foreground">
              {slab.minExperienceMonths}–{slab.maxExperienceMonths} months
            </span>
            <span className="text-blue-500">→</span>
            <span className="text-sm font-extrabold text-foreground">
              {slab.annualQuota}
              <span className="ml-1 text-xs font-medium text-muted-foreground">days/year</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export type LeavePolicyFormProps = {
  open: boolean
  formKey?: string
  defaultValues?: LeavePolicyFormValues
  onSubmit: (values: LeavePolicyFormValues) => void
}

function FormContent() {
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = useFormContext<LeavePolicyFormValues>()

  const {
    fields: slabFields,
    append: appendSlab,
    remove: removeSlab,
  } = useFieldArray({
    control,
    name: 'ruleSlabs',
  })

  const {
    data: leaveTypesData,
    isLoading: loadingLeaveTypes,
    isError: leaveTypesError,
  } = useLeaveTypes({ page: 1, limit: 100, isActive: true })
  const leaveTypeOptions = useMemo(() => leaveTypesData?.data ?? [], [leaveTypesData])
  const leaveTypeItems = useMemo(
    () => Object.fromEntries(leaveTypeOptions.map((lt) => [lt.id, `${lt.name} (${lt.code})`])),
    [leaveTypeOptions],
  )
  const eligibilityRules = useWatch({ control, name: 'eligibilityRules' })
  const hasEligibilityRules = Boolean(eligibilityRules)

  return (
    <div className="space-y-6">
      {/* General Info */}
      <section>
        <h3 className="mb-4 text-sm font-bold text-foreground">General Information</h3>
        <div className="space-y-4">
          <Field className="gap-2">
            <FieldLabel className="text-xs font-bold">
              Leave Type <span className="text-destructive">*</span>
            </FieldLabel>
            <Controller
              name="leaveTypeId"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value || null}
                  onValueChange={(value) => field.onChange(value ?? '')}
                  disabled={loadingLeaveTypes || leaveTypesError}
                  items={leaveTypeItems}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select leave type" />
                  </SelectTrigger>
                  <SelectContent>
                    {loadingLeaveTypes ? (
                      <SelectItem value="" disabled>
                        Loading...
                      </SelectItem>
                    ) : leaveTypesError ? (
                      <SelectItem value="" disabled>
                        Failed to load leave types
                      </SelectItem>
                    ) : leaveTypeOptions.length === 0 ? (
                      <SelectItem value="" disabled>
                        No leave types available
                      </SelectItem>
                    ) : (
                      leaveTypeOptions.map((lt) => (
                        <SelectItem key={lt.id} value={lt.id}>
                          {lt.name} ({lt.code})
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.leaveTypeId && (
              <p className="text-xs text-destructive">{errors.leaveTypeId.message}</p>
            )}
          </Field>

          <Field className="gap-2">
            <FieldLabel htmlFor="policy-name" className="text-xs font-bold">
              Policy Name <span className="text-destructive">*</span>
            </FieldLabel>
            <Input
              id="policy-name"
              placeholder="e.g. Annual Leave Policy"
              className="h-10"
              aria-invalid={Boolean(errors.name)}
              maxLength={200}
              {...register('name')}
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </Field>

          <div className="grid grid-cols-3 gap-4">
            <Field className="gap-2">
              <FieldLabel htmlFor="effective-from" className="text-xs font-bold">
                Effective From <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                id="effective-from"
                type="date"
                className="h-10"
                aria-invalid={Boolean(errors.effectiveFrom)}
                {...register('effectiveFrom')}
              />
              {errors.effectiveFrom && (
                <p className="text-xs text-destructive">{errors.effectiveFrom.message}</p>
              )}
            </Field>

            <Field className="gap-2">
              <FieldLabel htmlFor="effective-to" className="text-xs font-bold">
                Effective To <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                id="effective-to"
                type="date"
                className="h-10"
                aria-invalid={Boolean(errors.effectiveTo)}
                {...register('effectiveTo')}
              />
              {errors.effectiveTo && (
                <p className="text-xs text-destructive">{errors.effectiveTo.message}</p>
              )}
            </Field>

            <Field className="gap-2">
              <FieldLabel htmlFor="carry-forward-date" className="text-xs font-bold">
                Carry Forward Date <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                id="carry-forward-date"
                type="date"
                className="h-10"
                aria-invalid={Boolean(errors.carryForwardDate)}
                {...register('carryForwardDate')}
              />
              {errors.carryForwardDate && (
                <p className="text-xs text-destructive">{errors.carryForwardDate.message}</p>
              )}
            </Field>
          </div>
        </div>
      </section>

      <Separator />

      {/* Configuration */}
      <section>
        <h3 className="mb-4 text-sm font-bold text-foreground">Configuration</h3>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Controller
              name="isPaid"
              control={control}
              render={({ field }) => (
                <div className="flex items-center gap-3">
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    className="data-checked:bg-emerald-500"
                  />
                  <span className="text-sm font-bold text-foreground">Paid Leave</span>
                </div>
              )}
            />

            <Controller
              name="isHalfDayAllowed"
              control={control}
              render={({ field }) => (
                <div className="flex items-center gap-3">
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    className="data-checked:bg-blue-500"
                  />
                  <span className="text-sm font-bold text-foreground">Half Day Allowed</span>
                </div>
              )}
            />

            <Controller
              name="sandwichRule"
              control={control}
              render={({ field }) => (
                <div className="flex items-center gap-3">
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    className="data-checked:bg-amber-500"
                  />
                  <span className="text-sm font-bold text-foreground">Sandwich Rule</span>
                </div>
              )}
            />

            <Controller
              name="requiresDocument"
              control={control}
              render={({ field }) => (
                <div className="flex items-center gap-3">
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    className="data-checked:bg-rose-500"
                  />
                  <span className="text-sm font-bold text-foreground">Requires Document</span>
                </div>
              )}
            />

            <Controller
              name="disableQuotaProration"
              control={control}
              render={({ field }) => (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      className="data-checked:bg-violet-500"
                    />
                    <span className="text-sm font-bold text-foreground">
                      Disable Quota Proration
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Grants full quota for the policy period; no join-date proration.
                  </p>
                </div>
              )}
            />
          </div>

          <Controller
            name="isActive"
            control={control}
            render={({ field }) => (
              <div className="flex items-center gap-3">
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  className="data-checked:bg-emerald-500"
                />
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="text-sm font-bold text-foreground">Active</span>
                  <span className="text-sm text-muted-foreground">Policy is available for use</span>
                </div>
              </div>
            )}
          />

          <div className="grid grid-cols-2 gap-4">
            <Field className="gap-2">
              <FieldLabel htmlFor="min-notice-days" className="text-xs font-bold">
                Min Notice Days
              </FieldLabel>
              <Input
                id="min-notice-days"
                type="number"
                min={0}
                className="h-10"
                aria-invalid={Boolean(errors.minNoticeDays)}
                {...register('minNoticeDays', { valueAsNumber: true })}
              />
              {errors.minNoticeDays && (
                <p className="text-xs text-destructive">{errors.minNoticeDays.message}</p>
              )}
            </Field>

            <Field className="gap-2">
              <FieldLabel htmlFor="benefit-min-service-months" className="text-xs font-bold">
                Minimum Service Required for Eligibility (months)
              </FieldLabel>
              <Input
                id="benefit-min-service-months"
                type="number"
                min={0}
                placeholder="No minimum"
                className="h-10"
                aria-invalid={Boolean(errors.benefitMinServiceMonths)}
                {...register('benefitMinServiceMonths', {
                  setValueAs: (v) => (v === '' ? undefined : Number(v)),
                })}
              />
              <p className="text-xs text-muted-foreground">
                Employee must have at least this many months of service at the company before this
                leave becomes usable.
              </p>
              {errors.benefitMinServiceMonths && (
                <p className="text-xs text-destructive">{errors.benefitMinServiceMonths.message}</p>
              )}
            </Field>
          </div>
        </div>
      </section>

      <Separator />

      {/* Rule Slabs */}
      <section>
        <div className="mb-1">
          <h3 className="text-sm font-bold text-foreground">
            1 · Policy Rules <span className="text-destructive">*</span>
          </h3>
          <p className="text-xs text-muted-foreground">
            Leave behaviour &amp; experience-based quota — stored as policy_rules (JSONB)
          </p>
        </div>

        <div className="mb-2 mt-4 flex items-center justify-between">
          <h4 className="text-[10.5px] font-bold uppercase tracking-wide text-muted-foreground">
            Experience-based Quota Rules <span className="text-destructive">*</span>
          </h4>
          <Button
            variant="outline"
            size="sm"
            type="button"
            onClick={() => appendSlab(initialRuleSlab)}
          >
            <Plus className="size-3" />
            Add slab
          </Button>
        </div>

        {slabFields.length === 0 && (
          <div className="flex items-center gap-2 rounded-lg border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">
            <Info className="size-4 shrink-0" />
            No slabs defined. Click "Add slab" to create experience-based quota rules.
          </div>
        )}

        <div className="space-y-3">
          {slabFields.map((field, index) => (
            <LeavePolicyRuleSlabForm
              key={field.id}
              index={index}
              onRemove={() => removeSlab(index)}
              canRemove={slabFields.length > 1}
            />
          ))}
        </div>

        {errors.ruleSlabs && !Array.isArray(errors.ruleSlabs) && (
          <p className="mt-2 text-xs text-destructive">{errors.ruleSlabs.message}</p>
        )}

        <RuleSlabsPreview />
      </section>

      <Separator />

      {/* Eligibility Rules */}
      <section>
        <div className="mb-4">
          <h3 className="text-sm font-bold text-foreground">2 · Eligibility Rules</h3>
          <p className="text-xs text-muted-foreground">
            Optionally target specific employees using nested AND / OR groups.
          </p>
        </div>

        <div className="mb-4 rounded-lg border border-border bg-card p-3.5">
          <div className="flex items-center gap-3">
            <Switch
              checked={!hasEligibilityRules}
              onCheckedChange={(checked) => {
                if (checked) {
                  setValue('eligibilityRules', undefined, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                  return
                }
                setValue('eligibilityRules', initialEligibilityRule, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }}
              className="data-checked:bg-emerald-500"
            />
            <div>
              <p className="text-sm font-bold text-foreground">Apply to all employees</p>
              <p className="text-xs text-muted-foreground">
                Turn off to define eligibility rules for specific employee groups.
              </p>
            </div>
          </div>
        </div>

        {hasEligibilityRules ? (
          <>
            <div className="mb-4 flex items-start gap-2 rounded-lg border border-blue-500/20 bg-blue-500/10 px-3.5 py-3 text-xs text-foreground">
              <Info className="mt-0.5 size-4 shrink-0 text-blue-500" />
              <p>
                Build nested condition groups. Use <span className="font-bold">AND</span> to require
                all, <span className="font-bold">OR</span> to require any. Groups can contain other
                groups — the JSON below updates live.
              </p>
            </div>

            <LeavePolicyEligibilityRuleForm parentPath="eligibilityRules" />
            {errors.eligibilityRules && !Array.isArray(errors.eligibilityRules) && (
              <p className="mt-2 text-xs text-destructive">
                {(errors.eligibilityRules as { rules?: { message?: string } }).rules?.message ??
                  (errors.eligibilityRules as { message?: string }).message}
              </p>
            )}

            <div className="mt-4">
              <EligibilityRulesJsonPreview parentPath="eligibilityRules" />
            </div>
          </>
        ) : (
          <div className="rounded-lg border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">
            No eligibility rules defined. Policy will apply to all employees.
          </div>
        )}
      </section>
    </div>
  )
}

export const LeavePolicyForm = memo(function LeavePolicyForm({
  open,
  formKey,
  defaultValues,
  onSubmit,
}: LeavePolicyFormProps) {
  const form = useForm<LeavePolicyFormValues>({
    resolver: zodResolver(leavePolicyFormSchema),
    defaultValues: defaultValues ?? initialLeavePolicyForm,
    mode: 'onChange',
  })

  const { reset, handleSubmit } = form

  useEffect(() => {
    if (!open) return
    reset(defaultValues ?? initialLeavePolicyForm)
  }, [open, formKey, reset, defaultValues])

  return (
    <FormProvider {...form}>
      <form id={LEAVE_POLICY_FORM_ID} onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <FormContent />
      </form>
    </FormProvider>
  )
})
