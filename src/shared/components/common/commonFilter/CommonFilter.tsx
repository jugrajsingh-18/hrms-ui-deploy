import { Filter } from 'lucide-react'

import { Button } from '@/shared/components/ui/button'
import { Field, FieldLabel } from '@/shared/components/ui/field'
import { Input } from '@/shared/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { Textarea } from '@/shared/components/ui/textarea'
import { cn } from '@/shared/utils'
import {
  CommonFilterProps,
  CommonFilterValue,
  CommonFilterDateRangeValue,
  CommonFilterField,
  CommonFilterValues,
} from './commonFilter.types'

// Value coercers

function asString(value: CommonFilterValue | undefined): string {
  return typeof value === 'string' ? value : ''
}

function asArray(value: CommonFilterValue | undefined): string[] {
  return Array.isArray(value) ? value : []
}

function asDateRange(value: CommonFilterValue | undefined): CommonFilterDateRangeValue {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
}

function openDateInputPicker(inputId: string) {
  const input = document.getElementById(inputId) as
    | (HTMLInputElement & { showPicker?: () => void })
    | null

  input?.focus()
  input?.showPicker?.()
}

// Per-type field renderers

// Internal onChange — does NOT yet know about the full filters object.
// The full-filters call happens once in handleChange inside CommonFilter.
type OnChangeFn = (key: string, value: CommonFilterValue) => void

type RenderFn = (
  field: CommonFilterField,
  value: CommonFilterValue | undefined,
  onChange: OnChangeFn,
) => React.ReactNode

const fieldColSpanClass: Record<NonNullable<CommonFilterField['colSpan']>, string> = {
  1: '',
  2: 'md:col-span-2 xl:col-span-2',
  3: 'md:col-span-2 xl:col-span-3',
  4: 'md:col-span-2 xl:col-span-4',
}

const filterControlClassName = 'h-9 min-h-9'

const fieldRenderers: Record<string, RenderFn> = {
  date: (field, value, onChange) => (
    <Input
      id={field.key}
      type="date"
      value={asString(value)}
      onChange={(e) => onChange(field.key, e.target.value)}
      min={'min' in field && field.min !== undefined ? String(field.min) : undefined}
      max={'max' in field && field.max !== undefined ? String(field.max) : undefined}
      disabled={field.disabled}
      className={cn(filterControlClassName, 'cursor-pointer', field.inputClassName)}
    />
  ),

  select: (field, value, onChange) => {
    const options = 'options' in field ? field.options : []
    const items = Object.fromEntries(options.map((opt) => [opt.value, opt.label]))

    return (
      <Select
        value={asString(value)}
        onValueChange={(next) => onChange(field.key, (next ?? '') as string)}
        disabled={field.disabled}
        items={items}
      >
        <SelectTrigger className={cn(filterControlClassName, 'w-full', field.inputClassName)}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt.value || 'empty'} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    )
  },

  'multi-select': (field, value, onChange) => {
    const selectedValues = asArray(value)

    return (
      <Popover>
        <PopoverTrigger
          render={
            <Button
              variant="outline"
              className={cn(
                filterControlClassName,
                'w-full justify-start bg-transparent px-2.5 text-left font-normal',
                selectedValues.length === 0 && 'text-muted-foreground',
                field.inputClassName,
              )}
              disabled={field.disabled}
            />
          }
        >
          {selectedValues.length > 0 ? `${selectedValues.length} selected` : 'Select options'}
        </PopoverTrigger>
        <PopoverContent align="start" className="w-64">
          <div className="space-y-2">
            {'options' in field &&
              field.options.map((opt) => {
                const checked = selectedValues.includes(opt.value)
                return (
                  <label
                    key={opt.value}
                    className="flex items-center gap-2 text-sm text-foreground"
                  >
                    <Input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        onChange(
                          field.key,
                          e.target.checked
                            ? [...selectedValues, opt.value]
                            : selectedValues.filter((v) => v !== opt.value),
                        )
                      }
                      className="size-4 p-0"
                    />
                    {opt.label}
                  </label>
                )
              })}
          </div>
        </PopoverContent>
      </Popover>
    )
  },

  'date-range': (field, value, onChange) => {
    const range = asDateRange(value)
    const minMax = {
      min: 'min' in field && field.min !== undefined ? String(field.min) : undefined,
      max: 'max' in field && field.max !== undefined ? String(field.max) : undefined,
    }

    return (
      <div className="grid gap-2 sm:grid-cols-2">
        <Input
          id={`${field.key}-from`}
          type="date"
          aria-label={'fromLabel' in field ? field.fromLabel : `${field.label} from`}
          value={range.from ?? ''}
          onChange={(e) => onChange(field.key, { ...range, from: e.target.value })}
          {...minMax}
          disabled={field.disabled}
          className={cn(filterControlClassName, 'cursor-pointer', field.inputClassName)}
        />
        <Input
          id={`${field.key}-to`}
          type="date"
          aria-label={'toLabel' in field ? field.toLabel : `${field.label} to`}
          value={range.to ?? ''}
          onChange={(e) => onChange(field.key, { ...range, to: e.target.value })}
          {...minMax}
          disabled={field.disabled}
          className={cn(filterControlClassName, 'cursor-pointer', field.inputClassName)}
        />
      </div>
    )
  },

  textarea: (field, value, onChange) => (
    <Textarea
      value={asString(value)}
      onChange={(e) => onChange(field.key, e.target.value)}
      placeholder={'placeholder' in field ? field.placeholder : undefined}
      rows={'rows' in field ? (field.rows ?? 3) : 3}
      disabled={field.disabled}
      className={cn(filterControlClassName, 'resize-y py-1', field.inputClassName)}
    />
  ),

  checkbox: (field, value, onChange) => {
    const trueValue = 'trueValue' in field ? (field.trueValue ?? 'true') : 'true'
    const falseValue = 'falseValue' in field ? (field.falseValue ?? 'false') : 'false'

    return (
      <Input
        type="checkbox"
        checked={(asString(value) || falseValue) === trueValue}
        onChange={(e) => onChange(field.key, e.target.checked ? trueValue : falseValue)}
        disabled={field.disabled}
        className={cn('size-4 p-0 text-primary', field.inputClassName)}
      />
    )
  },

  radio: (field, value, onChange) => (
    <div className="flex min-h-9 flex-wrap items-center gap-3">
      {'options' in field &&
        field.options.map((opt) => (
          <label key={opt.value} className="flex items-center gap-2 text-sm text-foreground">
            <Input
              type="radio"
              name={field.key}
              value={opt.value}
              checked={asString(value) === opt.value}
              onChange={(e) => onChange(field.key, e.target.value)}
              disabled={field.disabled}
              className={cn('size-4 p-0 text-primary', field.inputClassName)}
            />
            {opt.label}
          </label>
        ))}
    </div>
  ),
}

// ─── Default renderer (text, number, email, …) ────────────────────────────────

function DefaultFieldRenderer({
  field,
  value,
  onChange,
}: {
  field: CommonFilterField
  value: CommonFilterValue | undefined
  onChange: OnChangeFn
}) {
  return (
    <Input
      type={field.type}
      value={asString(value)}
      onChange={(e) => onChange(field.key, e.target.value)}
      placeholder={'placeholder' in field ? field.placeholder : undefined}
      min={'min' in field ? field.min : undefined}
      max={'max' in field ? field.max : undefined}
      step={'step' in field ? field.step : undefined}
      disabled={field.disabled}
      className={cn(filterControlClassName, field.inputClassName)}
    />
  )
}

// Field wrapper

function FilterField({
  field,
  value,
  onChange,
}: {
  field: CommonFilterField
  value: CommonFilterValue | undefined
  onChange: OnChangeFn
}) {
  const render = fieldRenderers[field.type]
  const labelTargetId = field.type === 'date-range' ? `${field.key}-from` : field.key
  const opensDatePicker = field.type === 'date' || field.type === 'date-range'

  return (
    <Field
      className={cn('space-y-1.5 gap-1.5', fieldColSpanClass[field.colSpan ?? 1], field.className)}
    >
      <FieldLabel
        htmlFor={labelTargetId}
        onClick={
          opensDatePicker
            ? (event) => {
                event.preventDefault()
                openDateInputPicker(labelTargetId)
              }
            : undefined
        }
        className={cn(
          'text-xs font-bold uppercase tracking-wide text-muted-foreground',
          opensDatePicker && !field.disabled && 'cursor-pointer',
        )}
      >
        {field.label}
      </FieldLabel>
      {render ? (
        render(field, value, onChange)
      ) : (
        <DefaultFieldRenderer field={field} value={value} onChange={onChange} />
      )}
    </Field>
  )
}

// Public component

export function CommonFilter({
  fields,
  values,
  title = 'Filters',
  description,
  clearLabel = 'Clear filters',
  className,
  footer,
  headerActions,
  showHeaderClearButton = true,
  onChange,
  onClear,
  gridClassName,
}: CommonFilterProps) {
  // ✅ One place where the updated filters snapshot is built and forwarded.
  //    All field renderers stay simple — they just call onChange(key, value).
  function handleChange(key: string, value: CommonFilterValue) {
    const updatedFilters: CommonFilterValues = { ...values, [key]: value }
    onChange(key, value, updatedFilters)
  }

  return (
    <section className={cn('rounded-xl border border-border bg-card p-4 shadow-sm', className)}>
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <Filter className="size-4" />
            {title}
          </div>
          {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {headerActions}
          {showHeaderClearButton ? (
            <Button variant="outline" size="sm" onClick={onClear} className="w-full sm:w-auto">
              {clearLabel}
            </Button>
          ) : null}
        </div>
      </div>

      <div
        className={cn(
          'grid gap-3',
          gridClassName ?? 'md:grid-cols-2 xl:grid-cols-4',
        )}
      >
        {fields.map((field) => (
          <FilterField
            key={field.key}
            field={field}
            value={values[field.key]}
            onChange={handleChange}
          />
        ))}
      </div>

      {footer ? <div className="mt-4 flex flex-wrap justify-end gap-2">{footer}</div> : null}
    </section>
  )
}
