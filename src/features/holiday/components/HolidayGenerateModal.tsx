import { memo, useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { Copy, RotateCcw } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { Button } from '@/shared/components/ui/button'
import { Switch } from '@/shared/components/ui/switch'
import { Field, FieldLabel } from '@/shared/components/ui/field'
import {
  holidayGenerateSchema,
  initialHolidayGenerateForm,
  type HolidayGenerateFormValues,
} from '../schemas/holidayGenerate.schema'
import { RadioGroup, RadioGroupItem } from '@/shared/components/ui/radio-group'
import { NativeSelect, NativeSelectOption } from '@/shared/components/ui/native-select'

const selectClassName = 'w-full [&_[data-slot=native-select]]:h-9'
const currentYear = new Date().getFullYear()

export type HolidayGenerateModalProps = {
  open: boolean
  loading?: boolean
  onClose: () => void
  onSubmit: (values: HolidayGenerateFormValues) => void
}

export const HolidayGenerateModal = memo(function HolidayGenerateModal({
  open,
  loading = false,
  onClose,
  onSubmit,
}: HolidayGenerateModalProps) {
  const {
    register,
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isValid },
  } = useForm<HolidayGenerateFormValues>({
    resolver: zodResolver(holidayGenerateSchema),
    defaultValues: initialHolidayGenerateForm,
    mode: 'onChange',
  })
  const selectedSource = watch('source')
  useEffect(() => {
    if (!open) return

    reset({
      ...initialHolidayGenerateForm,
      sourceYear: String(currentYear),
      targetYear: String(currentYear + 1),
      countryCode: 'IN',
    })
  }, [open, reset])

  return (
    <Dialog open={open} onOpenChange={(value) => !value && onClose()}>
      <DialogContent className="w-full sm:max-w-2xl">
        <DialogHeader className="-mx-4 border-b border-border px-6 pb-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-500/15 p-3">
              <RotateCcw className="size-5 text-violet-400" />
            </div>

            <div>
              <DialogTitle>Generate Holiday Calendar</DialogTitle>

              <DialogDescription>Copy holidays from one year to another.</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form id="holiday-generate-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Controller
            control={control}
            name="source"
            render={({ field }) => (
              <Field className="gap-3">
                <FieldLabel className="text-xs font-bold">Generation Source</FieldLabel>

                <RadioGroup
                  value={field.value}
                  onValueChange={field.onChange}
                  className="grid grid-cols-2 gap-3 md:grid-cols-2"
                >
                  {/* Existing */}
                  <label
                    htmlFor="existing"
                    className={`cursor-pointer rounded-xl border p-4 transition-all ${
                      field.value === 'existing'
                        ? 'border-blue-500 bg-blue-500/5'
                        : 'border-border hover:border-blue-500/40'
                    }`}
                  >
                    <div className="flex items-center  gap-3">
                      <RadioGroupItem id="existing" value="existing" />

                      <div className="flex flex-1 min-w-0 gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-500/15">
                          <Copy className="size-4 text-violet-400" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold leading-5 text-foreground">
                            Existing Year
                          </p>

                          <p className="mt-1 text-xs leading-5 break-words text-muted-foreground">
                            Copy holidays from an existing year.
                          </p>
                        </div>
                      </div>
                    </div>
                  </label>

                  {/* API */}
                  <label
                    htmlFor="api"
                    className={`cursor-pointer rounded-xl border p-4 transition-all ${
                      field.value === 'api'
                        ? 'border-blue-500 bg-blue-500/5'
                        : 'border-border hover:border-blue-500/40'
                    }`}
                  >
                    <div className="flex items-center  gap-3">
                      <RadioGroupItem id="api" value="api" />

                      <div className="flex min-w-0 gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/15">
                          <RotateCcw className="size-4 text-blue-400" />
                        </div>

                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground">
                            External Calendar API
                          </p>

                          <p className="text-xs text-muted-foreground">
                            Fetch holidays from an country API.
                          </p>
                        </div>
                      </div>
                    </div>
                  </label>
                </RadioGroup>
              </Field>
            )}
          />

          <div className="grid grid-cols-2 gap-3 md:grid-cols-2">
            {selectedSource === 'existing' ? (
              <Field className="gap-3">
                <FieldLabel className="text-xs font-bold">
                  Source Year <span className="text-destructive">*</span>
                </FieldLabel>

                <NativeSelect
                  className={selectClassName}
                  disabled={loading}
                  {...register('sourceYear')}
                >
                  {Array.from({ length: 5 }, (_, index) => {
                    const year = currentYear - index

                    return (
                      <NativeSelectOption key={year} value={String(year)}>
                        {year}
                      </NativeSelectOption>
                    )
                  })}
                </NativeSelect>

                {errors.sourceYear && (
                  <p className="text-xs text-destructive">{errors.sourceYear.message}</p>
                )}
              </Field>
            ) : (
              <Field className="gap-3">
                <FieldLabel className="text-xs font-bold">
                  Target Year <span className="text-destructive">*</span>
                </FieldLabel>

                <NativeSelect
                  className={selectClassName}
                  disabled={loading}
                  {...register('targetYear')}
                >
                  {Array.from({ length: 5 }, (_, index) => {
                    const year = currentYear + 1 + index

                    return (
                      <NativeSelectOption key={year} value={String(year)}>
                        {year}
                      </NativeSelectOption>
                    )
                  })}
                </NativeSelect>

                {errors.targetYear && (
                  <p className="text-xs text-destructive">{errors.targetYear.message}</p>
                )}
              </Field>
            )}

            {selectedSource === 'existing' ? (
              <Field className="gap-3">
                <FieldLabel className="text-xs font-bold">
                  Target Year <span className="text-destructive">*</span>
                </FieldLabel>

                <NativeSelect
                  className={selectClassName}
                  disabled={loading}
                  {...register('targetYear')}
                >
                  {Array.from({ length: 5 }, (_, index) => {
                    const year = currentYear + 1 + index

                    return (
                      <NativeSelectOption key={year} value={String(year)}>
                        {year}
                      </NativeSelectOption>
                    )
                  })}
                </NativeSelect>

                {errors.targetYear && (
                  <p className="text-xs text-destructive">{errors.targetYear.message}</p>
                )}
              </Field>
            ) : (
              <Field className="gap-3">
                <FieldLabel className="text-xs font-bold">
                  Country <span className="text-destructive">*</span>
                </FieldLabel>

                <NativeSelect
                  className={selectClassName}
                  disabled={loading}
                  {...register('countryCode')}
                >
                  <NativeSelectOption value="IN">India</NativeSelectOption>
                  <NativeSelectOption value="US">United States</NativeSelectOption>
                  <NativeSelectOption value="GB">United Kingdom</NativeSelectOption>
                </NativeSelect>

                {errors.countryCode && (
                  <p className="text-xs text-destructive">{errors.countryCode.message}</p>
                )}
              </Field>
            )}
          </div>

          <Controller
            control={control}
            name="overwriteExisting"
            render={({ field }) => (
              <div className="flex items-center gap-3 rounded-xl border border-border p-4">
                <Switch
                  className="data-checked:bg-emerald-500 cursor-pointer"
                  checked={field.value}
                  disabled={loading}
                  onCheckedChange={field.onChange}
                />

                <div>
                  <p className="text-sm font-semibold">Overwrite Existing Holidays</p>

                  <p className="text-xs text-muted-foreground">
                    Replace existing holidays in the target year.
                  </p>
                </div>
              </div>
            )}
          />
        </form>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>

          <Button
            className="bg-blue-500 text-white hover:bg-blue-500/90"
            type="submit"
            form="holiday-generate-form"
            disabled={!isValid || loading}
          >
            {loading ? 'Generating...' : 'Generate Holidays'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
})
