import { memo, useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { ColorPicker } from '@/shared/components/ui/color-picker'
import { Field, FieldLabel } from '@/shared/components/ui/field'
import { Input } from '@/shared/components/ui/input'
import { Switch } from '@/shared/components/ui/switch'
import { Info } from 'lucide-react'
import {
  initialLeaveTypeForm,
  leaveTypeFormSchema,
  type LeaveTypeFormValues,
} from '../schemas/leaveTypeForm.schema'

export const LEAVE_TYPE_FORM_ID = 'leave-type-form'

export type LeaveTypeFormProps = {
  open: boolean
  formKey?: string
  defaultValues?: LeaveTypeFormValues
  onSubmit: (values: LeaveTypeFormValues) => void
}

export const LeaveTypeForm = memo(function LeaveTypeForm({
  open,
  formKey,
  defaultValues,
  onSubmit,
}: LeaveTypeFormProps) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<LeaveTypeFormValues>({
    resolver: zodResolver(leaveTypeFormSchema),
    defaultValues: defaultValues ?? initialLeaveTypeForm,
    mode: 'onChange',
  })

  useEffect(() => {
    if (!open) return
    reset(defaultValues ?? initialLeaveTypeForm)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, formKey, reset])

  return (
    <form id={LEAVE_TYPE_FORM_ID} onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="flex flex-col gap-4">
        <Field className="gap-2">
          <FieldLabel htmlFor="leave-type-name" className="text-xs font-bold">
            Name <span className="text-destructive">*</span>
          </FieldLabel>
          <Input
            id="leave-type-name"
            placeholder="e.g. Casual Leave"
            className="h-10"
            aria-invalid={Boolean(errors.name)}
            maxLength={100}
            {...register('name')}
          />
          {errors.name ? <p className="text-xs text-destructive">{errors.name.message}</p> : null}
        </Field>

        <Field className="gap-2">
          <FieldLabel htmlFor="leave-type-code" className="text-xs font-bold">
            Code <span className="text-destructive">*</span>
          </FieldLabel>
          <Input
            id="leave-type-code"
            placeholder="e.g. CL"
            maxLength={10}
            className="h-10 font-mono uppercase"
            aria-invalid={Boolean(errors.code)}
            {...register('code', {
              onChange: (event) => {
                event.target.value = event.target.value.toUpperCase()
              },
            })}
          />
          {errors.code ? <p className="text-xs text-destructive">{errors.code.message}</p> : null}
        </Field>
      </div>

      <Field className="gap-2">
        <FieldLabel className="text-xs font-bold">Color</FieldLabel>
        <Controller
          name="color"
          control={control}
          render={({ field }) => (
            <ColorPicker
              value={field.value}
              onChange={field.onChange}
              pickerAriaLabel="Choose leave type color"
              hexAriaLabel="Leave type color hex value"
            />
          )}
        />
        {errors.color ? <p className="text-xs text-destructive">{errors.color.message}</p> : null}
      </Field>

      <Controller
        name="active"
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
              <span className="text-sm text-muted-foreground">
                Leave type is available for policy assignment
              </span>
            </div>
          </div>
        )}
      />

      <div className="flex gap-3 rounded-lg border border-blue-500/40 bg-blue-500/10 px-4 py-3 text-sm text-blue-700 dark:text-blue-200">
        <Info className="mt-0.5 size-4 shrink-0" />
        <p>Code must be unique (2-10 characters). Used in reports and balance sheets.</p>
      </div>
    </form>
  )
})
