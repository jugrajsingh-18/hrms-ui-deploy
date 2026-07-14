import { memo, useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'

import { Field, FieldLabel } from '@/shared/components/ui/field'
import { Input } from '@/shared/components/ui/input'
import { Switch } from '@/shared/components/ui/switch'

import {
  holidayFormSchema,
  initialHolidayForm,
  type HolidayFormValues,
} from '../schemas/holidayForm.schema'
import { RadioGroup, RadioGroupItem } from '@/shared/components/ui/radio-group'

export const HOLIDAY_FORM_ID = 'holiday-form'

export type HolidayFormProps = {
  open: boolean
  formKey?: string
  loading?: boolean
  defaultValues?: HolidayFormValues
  isEditMode?: boolean
  onSubmit: (values: HolidayFormValues) => void
  onDirtyChange?: (dirty: boolean) => void
  onValidChange?: (valid: boolean) => void
}

export const HolidayForm = memo(function HolidayForm({
  open,
  formKey,
  loading = false,
  defaultValues,
  isEditMode = false,
  onSubmit,
  onDirtyChange,
  onValidChange,
}: HolidayFormProps) {
  const {
    register,
    control,
    watch,
    reset,
    handleSubmit,
    formState: { errors, isDirty, isValid },
  } = useForm<HolidayFormValues>({
    resolver: zodResolver(holidayFormSchema),
    defaultValues: defaultValues ?? initialHolidayForm,
    mode: 'onChange',
  })

  useEffect(() => {
    if (!open) return

    reset(defaultValues ?? initialHolidayForm)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, formKey])

  useEffect(() => {
    onDirtyChange?.(isDirty)
  }, [isDirty, onDirtyChange])

  useEffect(() => {
    onValidChange?.(isValid)
  }, [isValid, onValidChange])

  const selectedDate = watch('date')

  const selectedYear = selectedDate ? new Date(selectedDate).getFullYear() : ''

  return (
    <form id={HOLIDAY_FORM_ID} onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <Field className="gap-2">
        <FieldLabel htmlFor="holiday-name" className="text-xs font-bold">
          Holiday Name <span className="text-destructive">*</span>
        </FieldLabel>

        <Input
          id="holiday-name"
          placeholder="e.g. Republic Day"
          maxLength={100}
          className="h-10"
          disabled={loading}
          aria-invalid={Boolean(errors.name)}
          {...register('name')}
        />

        {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
      </Field>

      <div className={isEditMode ? 'grid grid-cols-2 gap-4' : 'space-y-4'}>
        <Field className="gap-2">
          <FieldLabel htmlFor="holiday-date" className="text-xs font-bold">
            Holiday Date <span className="text-destructive">*</span>
          </FieldLabel>

          <Input
            id="holiday-date"
            type="date"
            className="h-10"
            disabled={loading}
            aria-invalid={Boolean(errors.date)}
            {...register('date')}
          />

          {errors.date && <p className="text-xs text-destructive">{errors.date.message}</p>}
        </Field>

        {isEditMode && (
          <Field className="gap-2">
            <FieldLabel className="text-xs font-bold">Year</FieldLabel>

            <Input
              value={selectedYear}
              readOnly
              tabIndex={-1}
              className="h-10 cursor-not-allowed  bg-muted text-muted-foreground opacity-100"
            />
          </Field>
        )}
      </div>

      <Controller
        name="isOptional"
        control={control}
        render={({ field }) => (
          <Field className="gap-3">
            <FieldLabel className="text-xs font-bold">
              Holiday Category <span className="text-destructive">*</span>
            </FieldLabel>

            <RadioGroup
              value={field.value ? 'optional' : 'mandatory'}
              onValueChange={(value) => field.onChange(value === 'optional')}
              disabled={loading}
              className="grid grid-cols-2 gap-3"
            >
              <label
                htmlFor="mandatory"
                className={`flex h-14 cursor-pointer items-center rounded-xl border px-4 transition-all ${
                  !field.value
                    ? 'border-blue-500 bg-blue-500/5'
                    : 'border-border hover:border-blue-500/40'
                } ${loading ? 'pointer-events-none opacity-60' : ''}`}
              >
                <div className="flex w-full items-center gap-3">
                  <RadioGroupItem id="mandatory" value="mandatory" />

                  <span className="text-sm font-semibold text-foreground">Mandatory</span>
                </div>
              </label>
              <label
                htmlFor="optional"
                className={`flex h-14 cursor-pointer items-center rounded-xl border px-4 transition-all ${
                  field.value
                    ? 'border-blue-500 bg-blue-500/5'
                    : 'border-border hover:border-blue-500/40'
                } ${loading ? 'pointer-events-none opacity-60' : ''}`}
              >
                <div className="flex w-full items-center gap-3">
                  <RadioGroupItem id="optional" value="optional" />

                  <span className="text-sm font-semibold text-foreground">Optional</span>
                </div>
              </label>
            </RadioGroup>

            {errors.isOptional && (
              <p className="text-xs text-destructive">{errors.isOptional.message}</p>
            )}
          </Field>
        )}
      />

      <Controller
        name="isActive"
        control={control}
        render={({ field }) => (
          <div className="flex items-center gap-3">
            <Switch
              checked={field.value}
              disabled={loading}
              onCheckedChange={field.onChange}
              className="data-checked:bg-emerald-500"
            />

            <div className="flex flex-col">
              <span className="text-sm font-bold">Active</span>

              <span className="text-sm text-muted-foreground">
                Holiday is available for leave calculations
              </span>
            </div>
          </div>
        )}
      />
    </form>
  )
})
