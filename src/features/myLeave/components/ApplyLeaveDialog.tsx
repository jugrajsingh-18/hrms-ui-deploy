import { useEffect, useMemo, useState } from 'react'
import { z } from 'zod'
import { type ApplicableLeaveTypeResponseDto, useApplicableLeaveTypes } from '@/features/leaveType'
import {
  calculateLeaveDays,
  type LeaveApplicationResponseDto,
  normalizeHolidayDate,
  useCreateLeaveApplication,
  useUpdateLeaveApplication,
} from '@/features/leaveApplication'
import { useAuth } from '@/features/auth'
import { useHolidayCalendar } from '@/features/holiday'
import { CalendarDays, ChevronLeft, ChevronRight, Clock3, FileCheck } from 'lucide-react'
import { CommonDrawer } from '@/shared/components/common/commonDrawer/CommonDrawer'
import { Button } from '@/shared/components/ui/button'
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog'
import { Field, FieldLabel } from '@/shared/components/ui/field'
import { Input } from '@/shared/components/ui/input'
import { NativeSelect, NativeSelectOption } from '@/shared/components/ui/native-select'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select'
import { Switch } from '@/shared/components/ui/switch'
import { Textarea } from '@/shared/components/ui/textarea'
import { cn } from '@/shared/utils'

type ApplyLeaveDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode?: 'create' | 'edit'
  application?: LeaveApplicationResponseDto | null
  onSuccess?: (application: LeaveApplicationResponseDto) => void
  applicableTypes?: ApplicableLeaveTypeResponseDto[]
  preselectedLeaveTypeId?: string
}

type FormState = {
  leaveTypeId: string
  leavePolicyId: string
  fromDate: string
  toDate: string
  isHalfDay: boolean
  halfDayType: 'first_half' | 'second_half'
  reason: string
  documentUrl: string
}

type FormErrors = Partial<Record<keyof FormState, string>>

const initialFormState: FormState = {
  leaveTypeId: '',
  leavePolicyId: '',
  fromDate: '',
  toDate: '',
  isHalfDay: false,
  halfDayType: 'first_half',
  reason: '',
  documentUrl: '',
}

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

const HALF_DAY_TYPE_ITEMS = {
  first_half: 'First half',
  second_half: 'Second half',
} as const

const monthFormatter = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' })
const dateLabelFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

const createDateFromIso = (value: string): Date => new Date(`${value}T00:00:00`)

const toIsoDate = (value: Date): string => {
  const year = value.getFullYear()
  const month = String(value.getMonth() + 1).padStart(2, '0')
  const day = String(value.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const BACKDATE_LIMIT_DAYS = 7

const getEarliestBackdateIso = (): string => {
  const date = new Date()
  date.setDate(date.getDate() - BACKDATE_LIMIT_DAYS)
  return toIsoDate(date)
}

const isCalendarDateSelectable = (iso: string): boolean => iso >= getEarliestBackdateIso()

const addMonths = (date: Date, offset: number): Date =>
  new Date(date.getFullYear(), date.getMonth() + offset, 1)

const isBetweenInclusive = (candidate: string, fromDate: string, toDate: string): boolean =>
  candidate >= fromDate && candidate <= toDate

const formatDisplayDate = (isoDate: string): string =>
  isoDate ? dateLabelFormatter.format(createDateFromIso(isoDate)).replace(/\//g, '-') : '--'

const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/

const isBirthdayLeaveType = (leaveTypeName?: string): boolean =>
  (leaveTypeName ?? '').toLowerCase().includes('birthday')

const extractMonthDay = (isoDate?: string): string | null => {
  if (!isoDate || isoDate.length < 10) {
    return null
  }
  return isoDate.slice(5, 10)
}

const createApplyLeaveFormSchema = (requiresDocument: boolean) =>
  z
    .object({
      leaveTypeId: z.string().min(1, 'Please select a leave type.'),
      leavePolicyId: z.string().min(1, 'Please select a leave policy.'),
      fromDate: z
        .string()
        .min(1, 'Please select a start date.')
        .regex(isoDatePattern, 'Start date is invalid.'),
      toDate: z
        .string()
        .min(1, 'Please select an end date.')
        .regex(isoDatePattern, 'End date is invalid.'),
      isHalfDay: z.boolean(),
      halfDayType: z.enum(['first_half', 'second_half'], {
        message: 'Please select half day type.',
      }),
      reason: z.string().max(2000, 'Reason must be 2000 characters or fewer.'),
      documentUrl: z.string().max(2000, 'Document URL must be 2000 characters or fewer.'),
    })
    .superRefine((value, ctx) => {
      if (value.fromDate < getEarliestBackdateIso()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['fromDate'],
          message: 'Leave can only be backdated up to 7 days.',
        })
      }

      if (value.toDate < value.fromDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['toDate'],
          message: 'End date must be the same as or after start date.',
        })
      }

      if (value.isHalfDay && value.fromDate !== value.toDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['toDate'],
          message: 'Half day leave must be for a single date.',
        })
      }

      const trimmedDocumentUrl = value.documentUrl.trim()
      if (requiresDocument && !trimmedDocumentUrl) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['documentUrl'],
          message: 'Document URL is required for this leave policy.',
        })
      }

      if (trimmedDocumentUrl) {
        try {
          new URL(trimmedDocumentUrl)
        } catch {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['documentUrl'],
            message: 'Please enter a valid URL (e.g. https://example.com/doc).',
          })
        }
      }
    })

const buildFormStateFromApplication = (
  application: LeaveApplicationResponseDto | null | undefined,
): FormState => {
  if (!application) {
    return initialFormState
  }

  return {
    leaveTypeId: application.leaveType?.id ?? '',
    leavePolicyId: application.leavePolicyId ?? '',
    fromDate: application.fromDate ?? '',
    toDate: application.toDate ?? '',
    isHalfDay: application.isHalfDay ?? false,
    halfDayType: application.halfDayType ?? 'first_half',
    reason: application.reason ?? '',
    documentUrl: application.documentUrl ?? '',
  }
}

export function ApplyLeaveDialog({
  open,
  onOpenChange,
  mode = 'create',
  application,
  onSuccess,
  applicableTypes: applicableTypesProp,
  preselectedLeaveTypeId = '',
}: ApplyLeaveDialogProps) {
  const { user } = useAuth()
  const { data: fetchedTypes } = useApplicableLeaveTypes(user?.id)
  const createMutation = useCreateLeaveApplication()
  const updateMutation = useUpdateLeaveApplication()
  const applicableTypes = useMemo(
    () => applicableTypesProp ?? fetchedTypes ?? [],
    [applicableTypesProp, fetchedTypes],
  )
  const isEditMode = mode === 'edit'

  const defaultCreateFormState = useMemo((): FormState => {
    if (!preselectedLeaveTypeId) {
      return initialFormState
    }

    const preselectedType = applicableTypes.find(
      (item) => item.leaveTypeId === preselectedLeaveTypeId,
    )
    if (!preselectedType) {
      return initialFormState
    }

    return {
      ...initialFormState,
      leaveTypeId: preselectedType.leaveTypeId,
      leavePolicyId: preselectedType.applicablePolicies[0]?.policyId ?? '',
    }
  }, [applicableTypes, preselectedLeaveTypeId])

  const baseFormState = useMemo(
    () => (isEditMode ? buildFormStateFromApplication(application) : defaultCreateFormState),
    [application, defaultCreateFormState, isEditMode],
  )

  const [form, setForm] = useState<FormState>(baseFormState)
  const [formErrors, setFormErrors] = useState<FormErrors>({})
  const [discardConfirmOpen, setDiscardConfirmOpen] = useState(false)
  const [visibleMonth, setVisibleMonth] = useState<Date>(new Date())

  useEffect(() => {
    if (!open) return

    setForm(baseFormState)
    setFormErrors({})
    setDiscardConfirmOpen(false)
    if (baseFormState.fromDate) {
      setVisibleMonth(createDateFromIso(baseFormState.fromDate))
    } else {
      setVisibleMonth(new Date())
    }
  }, [baseFormState, open])

  const validateForm = (candidate: FormState): FormErrors => {
    const result = createApplyLeaveFormSchema(requiresDocument).safeParse(candidate)
    if (result.success) {
      return {}
    }

    const errors: FormErrors = {}
    for (const issue of result.error.issues) {
      const field = issue.path[0]
      if (typeof field === 'string' && field in candidate && !errors[field as keyof FormState]) {
        errors[field as keyof FormState] = issue.message
      }
    }
    return errors
  }

  const selectedLeaveType = useMemo(
    () => applicableTypes.find((item) => item.leaveTypeId === form.leaveTypeId),
    [applicableTypes, form.leaveTypeId],
  )

  const leaveTypeItems = useMemo(
    () => Object.fromEntries(applicableTypes.map((lt) => [lt.leaveTypeId, lt.name])),
    [applicableTypes],
  )

  const selectedPolicy = useMemo(() => {
    if (!selectedLeaveType) return undefined
    if (form.leavePolicyId) {
      return selectedLeaveType.applicablePolicies.find(
        (policy) => policy.policyId === form.leavePolicyId,
      )
    }
    return selectedLeaveType.applicablePolicies[0]
  }, [form.leavePolicyId, selectedLeaveType])

  const showHalfDayFields = selectedPolicy?.isHalfDayAllowed ?? false
  const requiresDocument = selectedPolicy?.requiresDocument ?? false
  const showPolicySelect = (selectedLeaveType?.applicablePolicies.length ?? 0) > 1
  const sandwichRule = selectedPolicy?.sandwichRule ?? false

  const fromYear = form.fromDate ? Number(form.fromDate.slice(0, 4)) : undefined
  const toYear = form.toDate ? Number(form.toDate.slice(0, 4)) : undefined
  const secondaryYear = fromYear && toYear && toYear !== fromYear ? toYear : undefined

  const { data: fromYearHolidays } = useHolidayCalendar(fromYear)
  const { data: toYearHolidays } = useHolidayCalendar(secondaryYear)

  const holidayDates = useMemo(() => {
    const merged = [...(fromYearHolidays ?? []), ...(toYearHolidays ?? [])]
    return merged
      .filter((holiday) => holiday.isActive && !holiday.isOptional)
      .map((holiday) => normalizeHolidayDate(holiday.holidayDate))
  }, [fromYearHolidays, toYearHolidays])

  const estimatedDays = useMemo(() => {
    if (!form.fromDate || !form.toDate) return null
    return calculateLeaveDays({
      fromDate: form.fromDate,
      toDate: form.toDate,
      isHalfDay: form.isHalfDay,
      sandwichRule,
      holidayDates,
    })
  }, [form.fromDate, form.toDate, form.isHalfDay, sandwichRule, holidayDates])

  const reportingManagerName = user?.managerName?.trim()
  const reportingManagerMessage = reportingManagerName
    ? `Your request goes to ${reportingManagerName} (Reporting Manager) for approval.`
    : 'Your request goes to your Reporting Manager for approval.'

  const hasUnsavedChanges = useMemo(
    () =>
      form.leaveTypeId !== baseFormState.leaveTypeId ||
      form.leavePolicyId !== baseFormState.leavePolicyId ||
      form.fromDate !== baseFormState.fromDate ||
      form.toDate !== baseFormState.toDate ||
      form.isHalfDay !== baseFormState.isHalfDay ||
      form.halfDayType !== baseFormState.halfDayType ||
      form.reason !== baseFormState.reason ||
      form.documentUrl !== baseFormState.documentUrl,
    [baseFormState, form],
  )

  const monthGrid = useMemo(() => {
    const year = visibleMonth.getFullYear()
    const month = visibleMonth.getMonth()
    const firstDay = new Date(year, month, 1)
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const leadingBlankSlots = firstDay.getDay()

    const cells: Array<{ iso: string; day: number } | null> = []

    for (let index = 0; index < leadingBlankSlots; index += 1) {
      cells.push(null)
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(year, month, day)
      cells.push({ iso: toIsoDate(date), day })
    }

    while (cells.length % 7 !== 0) {
      cells.push(null)
    }

    return cells
  }, [visibleMonth])

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }))
    setFormErrors((current) => {
      if (!current[key]) return current
      return { ...current, [key]: undefined }
    })
  }

  const setDateRange = (fromDate: string, toDate: string) => {
    setForm((current) => ({
      ...current,
      fromDate,
      toDate,
    }))
    setFormErrors((current) => ({
      ...current,
      fromDate: undefined,
      toDate: undefined,
    }))
  }

  const handleCalendarDaySelect = (dayIso: string) => {
    if (!isCalendarDateSelectable(dayIso)) return

    if (form.isHalfDay) {
      setDateRange(dayIso, dayIso)
      return
    }

    if (!form.fromDate || !form.toDate || form.fromDate !== form.toDate) {
      setDateRange(dayIso, dayIso)
      return
    }

    if (dayIso < form.fromDate) {
      setDateRange(dayIso, form.fromDate)
      return
    }

    if (dayIso > form.toDate) {
      setDateRange(form.fromDate, dayIso)
      return
    }

    setDateRange(dayIso, dayIso)
  }

  const handleLeaveTypeChange = (leaveTypeId: string) => {
    const leaveType = applicableTypes.find((item) => item.leaveTypeId === leaveTypeId)
    const defaultPolicyId = leaveType?.applicablePolicies[0]?.policyId ?? ''
    setForm((current) => ({
      ...current,
      leaveTypeId,
      leavePolicyId: defaultPolicyId,
      isHalfDay: false,
    }))
    setFormErrors((current) => ({
      ...current,
      leaveTypeId: undefined,
      leavePolicyId: undefined,
      isHalfDay: undefined,
      halfDayType: undefined,
    }))
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    const normalizedForm: FormState = {
      ...form,
      leavePolicyId: form.leavePolicyId || selectedPolicy?.policyId || '',
      reason: form.reason.trim(),
      documentUrl: form.documentUrl.trim(),
    }

    const validationErrors = validateForm(normalizedForm)
    const birthdayLeaveSelected = isBirthdayLeaveType(selectedLeaveType?.name)

    if (birthdayLeaveSelected) {
      if (!user?.dateOfBirth) {
        validationErrors.fromDate =
          validationErrors.fromDate ?? 'Birthday leave requires your date of birth in profile.'
      } else {
        if (normalizedForm.fromDate !== normalizedForm.toDate) {
          validationErrors.toDate =
            validationErrors.toDate ?? 'Birthday leave must be applied for a single day.'
        }

        const selectedMonthDay = extractMonthDay(normalizedForm.fromDate)
        const dobMonthDay = extractMonthDay(user.dateOfBirth)
        if (selectedMonthDay && dobMonthDay && selectedMonthDay !== dobMonthDay) {
          validationErrors.fromDate =
            validationErrors.fromDate ?? 'Birthday leave can only be applied on your birthday date.'
        }
      }
    }

    if (estimatedDays !== null && estimatedDays <= 0) {
      validationErrors.toDate = 'Selected date range has no applicable leave days.'
    }

    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors)
      return
    }

    setFormErrors({})

    let response
    if (isEditMode && application?.id) {
      response = await updateMutation.mutateAsync({
        id: application.id,
        data: {
          leavePolicyId: normalizedForm.leavePolicyId,
          fromDate: normalizedForm.fromDate,
          toDate: normalizedForm.toDate,
          isHalfDay: normalizedForm.isHalfDay,
          halfDayType: normalizedForm.isHalfDay ? normalizedForm.halfDayType : undefined,
          reason: normalizedForm.reason,
          documentUrl: normalizedForm.documentUrl || undefined,
        },
      })
    } else {
      response = await createMutation.mutateAsync({
        leavePolicyId: normalizedForm.leavePolicyId,
        fromDate: normalizedForm.fromDate,
        toDate: normalizedForm.toDate,
        isHalfDay: normalizedForm.isHalfDay,
        halfDayType: normalizedForm.isHalfDay ? normalizedForm.halfDayType : undefined,
        reason: normalizedForm.reason || undefined,
        documentUrl: normalizedForm.documentUrl || undefined,
      })
    }

    onSuccess?.(response.data)
    onOpenChange(false)
  }

  const isSubmitting = createMutation.isPending || updateMutation.isPending

  const handleRequestClose = () => {
    if (hasUnsavedChanges && !isSubmitting) {
      setDiscardConfirmOpen(true)
      return
    }

    onOpenChange(false)
  }

  const handleConfirmDiscard = () => {
    setDiscardConfirmOpen(false)
    onOpenChange(false)
  }

  return (
    <>
      <CommonDrawer
        open={open}
        onClose={handleRequestClose}
        title={isEditMode ? 'Edit Leave Application' : 'Apply Leave'}
        subtitle={
          isEditMode
            ? 'Update leave type, dates, and reason before re-submitting your request.'
            : 'Select leave dates, add your reason, and submit your request for approval.'
        }
        icon={<FileCheck className="size-5" />}
        size="xl"
        widthClassName="w-full sm:!max-w-5xl"
        bodyClassName="space-y-4"
        footer={
          <>
            <Button type="button" variant="outline" onClick={handleRequestClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="apply-leave-form"
              disabled={
                isSubmitting ||
                (!isEditMode && applicableTypes.length === 0) ||
                (estimatedDays !== null && estimatedDays <= 0)
              }
            >
              {isSubmitting
                ? isEditMode
                  ? 'Saving...'
                  : 'Submitting...'
                : isEditMode
                  ? 'Save changes'
                  : 'Submit request'}
            </Button>
          </>
        }
      >
        <form id="apply-leave-form" className="space-y-4" onSubmit={handleSubmit} noValidate>
          <div className={cn('grid gap-4', showPolicySelect ? 'sm:grid-cols-2' : 'sm:grid-cols-1')}>
            <Field className="gap-2">
              <FieldLabel>Leave type</FieldLabel>
              <Select
                value={form.leaveTypeId || undefined}
                onValueChange={(value) => handleLeaveTypeChange(value ?? '')}
                items={leaveTypeItems}
              >
                <SelectTrigger className="h-10" aria-invalid={Boolean(formErrors.leaveTypeId)}>
                  <SelectValue placeholder="Select leave type" />
                </SelectTrigger>
                <SelectContent>
                  {applicableTypes.map((leaveType) => (
                    <SelectItem key={leaveType.leaveTypeId} value={leaveType.leaveTypeId}>
                      {leaveType.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formErrors.leaveTypeId ? (
                <p className="text-xs text-destructive">{formErrors.leaveTypeId}</p>
              ) : null}
            </Field>

            {showPolicySelect && (
              <Field className="gap-2">
                <FieldLabel>Policy</FieldLabel>
                <NativeSelect
                  className="h-10"
                  value={form.leavePolicyId}
                  onChange={(event) => updateField('leavePolicyId', event.target.value)}
                  aria-invalid={Boolean(formErrors.leavePolicyId)}
                >
                  {selectedLeaveType?.applicablePolicies.map((policy) => (
                    <NativeSelectOption key={policy.policyId} value={policy.policyId}>
                      {policy.policyName}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
                {formErrors.leavePolicyId ? (
                  <p className="text-xs text-destructive">{formErrors.leavePolicyId}</p>
                ) : null}
              </Field>
            )}
          </div>

          <div className="rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-sm text-foreground">
            {reportingManagerMessage}
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-4">
              <section className="space-y-4 rounded-xl border border-border/70 bg-muted/20 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
                      <CalendarDays className="size-4 text-primary" />
                      Leave duration
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Pick your leave period. Past dates can only go back 7 days. Weekends and
                      holidays are auto-adjusted.
                    </p>
                  </div>
                  {showHalfDayFields && (
                    <div className="flex items-center gap-2 rounded-xl border border-border/70 bg-background px-3 py-1.5">
                      <Clock3 className="size-4 text-primary" />
                      <span className="text-xs font-medium leading-tight text-foreground text-nowrap">
                        Half day
                      </span>
                      <Switch
                        checked={form.isHalfDay}
                        onCheckedChange={(checked) =>
                          setForm((current) => ({
                            ...current,
                            isHalfDay: checked,
                            toDate: checked ? current.fromDate : current.toDate,
                          }))
                        }
                      />
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-border/70 bg-background p-3">
                  <div className="flex items-center justify-between">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="rounded-md"
                      onClick={() => setVisibleMonth((current) => addMonths(current, -1))}
                    >
                      <ChevronLeft className="size-4" />
                    </Button>
                    <p className="text-sm font-semibold">{monthFormatter.format(visibleMonth)}</p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="rounded-md"
                      onClick={() => setVisibleMonth((current) => addMonths(current, 1))}
                    >
                      <ChevronRight className="size-4" />
                    </Button>
                  </div>

                  <div className="mt-2 grid grid-cols-7 gap-1">
                    {WEEKDAY_LABELS.map((label, idx) => (
                      <div
                        key={`${label}-${idx}`}
                        className="flex h-8 items-center justify-center text-xs font-medium text-muted-foreground"
                      >
                        {label}
                      </div>
                    ))}
                    {monthGrid.map((cell, index) => {
                      if (!cell) {
                        return <div key={`blank-${index}`} className="h-9" />
                      }

                      const isSelectedStart = cell.iso === form.fromDate
                      const isSelectedEnd = cell.iso === form.toDate
                      const inRange =
                        form.fromDate &&
                        form.toDate &&
                        isBetweenInclusive(cell.iso, form.fromDate, form.toDate)
                      const isDisabled = !isCalendarDateSelectable(cell.iso)

                      return (
                        <button
                          key={cell.iso}
                          type="button"
                          disabled={isDisabled}
                          onClick={() => handleCalendarDaySelect(cell.iso)}
                          className={cn(
                            'h-9 rounded-md text-sm transition-colors',
                            isDisabled && 'cursor-not-allowed opacity-40 hover:bg-transparent',
                            inRange && !isDisabled && 'bg-primary/15 text-foreground',
                            (isSelectedStart || isSelectedEnd) &&
                              !isDisabled &&
                              'bg-primary text-primary-foreground hover:bg-primary/90',
                            !inRange && !isDisabled && 'hover:bg-muted/60',
                          )}
                        >
                          {cell.day}
                        </button>
                      )
                    })}
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2">
                    <p className="text-xs text-muted-foreground">
                      {form.fromDate && form.toDate
                        ? `${formatDisplayDate(form.fromDate)} -> ${formatDisplayDate(form.toDate)}`
                        : 'Select start and end date'}
                    </p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setDateRange('', '')}
                      className="h-7 px-2 text-xs text-primary hover:text-primary"
                    >
                      Clear
                    </Button>
                  </div>
                </div>

                <div className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
                  <p className="rounded-md border border-border/60 bg-background px-2.5 py-2">
                    From:{' '}
                    <span className="font-medium text-foreground">
                      {formatDisplayDate(form.fromDate)}
                    </span>
                  </p>
                  <p className="rounded-md border border-border/60 bg-background px-2.5 py-2">
                    To:{' '}
                    <span className="font-medium text-foreground">
                      {formatDisplayDate(form.toDate)}
                    </span>
                  </p>
                </div>
                {formErrors.fromDate ? (
                  <p className="text-xs text-destructive">{formErrors.fromDate}</p>
                ) : null}
                {formErrors.toDate ? (
                  <p className="text-xs text-destructive">{formErrors.toDate}</p>
                ) : null}
              </section>

              {estimatedDays !== null && (
                <p className="rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
                  Estimated days:{' '}
                  <span className="font-medium text-foreground">{estimatedDays}</span>
                  {sandwichRule ? ' (sandwich rule applies)' : ' (weekends & holidays excluded)'}
                  {estimatedDays <= 0 ? (
                    <span className="mt-1 block text-amber-500">
                      No applicable leave days for this range.
                    </span>
                  ) : null}
                </p>
              )}
            </div>

            <div className="space-y-4">
              {showHalfDayFields && form.isHalfDay && (
                <Field className="gap-2">
                  <FieldLabel>Half day type</FieldLabel>
                  <Select
                    value={form.halfDayType}
                    onValueChange={(value) =>
                      value
                        ? updateField('halfDayType', value as FormState['halfDayType'])
                        : undefined
                    }
                    items={HALF_DAY_TYPE_ITEMS}
                  >
                    <SelectTrigger className="h-10" aria-invalid={Boolean(formErrors.halfDayType)}>
                      <SelectValue placeholder="Select half day type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="first_half">First half</SelectItem>
                      <SelectItem value="second_half">Second half</SelectItem>
                    </SelectContent>
                  </Select>
                  {formErrors.halfDayType ? (
                    <p className="text-xs text-destructive">{formErrors.halfDayType}</p>
                  ) : null}
                </Field>
              )}

              <Field className="gap-2">
                <FieldLabel>Reason (optional)</FieldLabel>
                <Textarea
                  value={form.reason}
                  onChange={(event) => updateField('reason', event.target.value)}
                  placeholder="Brief reason for leave"
                  rows={8}
                  aria-invalid={Boolean(formErrors.reason)}
                />
                {formErrors.reason ? (
                  <p className="text-xs text-destructive">{formErrors.reason}</p>
                ) : null}
              </Field>

              <Field className="gap-2">
                <FieldLabel>
                  Document URL
                  {requiresDocument ? ' (required)' : ' (optional)'}
                </FieldLabel>
                <Input
                  value={form.documentUrl}
                  onChange={(event) => updateField('documentUrl', event.target.value)}
                  placeholder="https://..."
                  aria-invalid={Boolean(formErrors.documentUrl)}
                />
                {formErrors.documentUrl ? (
                  <p className="text-xs text-destructive">{formErrors.documentUrl}</p>
                ) : null}
              </Field>
            </div>
          </div>
        </form>
      </CommonDrawer>

      <ConfirmDialog
        open={discardConfirmOpen}
        title="Discard unsaved changes?"
        message="You have unsaved changes in this leave request. Close without saving?"
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        variant="destructive"
        onConfirm={handleConfirmDiscard}
        onCancel={() => setDiscardConfirmOpen(false)}
      />
    </>
  )
}
