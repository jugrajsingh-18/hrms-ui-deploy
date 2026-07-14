import type { ReactNode } from 'react'

export type CommonFilterFieldBase = {
  key: string
  label: string
  colSpan?: 1 | 2 | 3 | 4
  className?: string
  inputClassName?: string
  disabled?: boolean
}

export type CommonFilterInputType =
  | 'text'
  | 'search'
  | 'number'
  | 'date'
  | 'datetime-local'
  | 'month'
  | 'time'
  | 'email'
  | 'tel'
  | 'url'
  | 'password'

export type CommonFilterInputField = CommonFilterFieldBase & {
  type: CommonFilterInputType
  placeholder?: string
  min?: string | number
  max?: string | number
  step?: string | number
}

export type CommonFilterSelectField = CommonFilterFieldBase & {
  type: 'select'
  options: {
    label: string
    value: string
  }[]
}

export type CommonFilterMultiSelectField = CommonFilterFieldBase & {
  type: 'multi-select'
  options: {
    label: string
    value: string
  }[]
  placeholder?: string
}

export type CommonFilterDateRangeField = CommonFilterFieldBase & {
  type: 'date-range'
  fromLabel?: string
  toLabel?: string
  min?: string
  max?: string
}

export type CommonFilterRadioField = CommonFilterFieldBase & {
  type: 'radio'
  options: {
    label: string
    value: string
  }[]
}

export type CommonFilterTextareaField = CommonFilterFieldBase & {
  type: 'textarea'
  placeholder?: string
  rows?: number
}

export type CommonFilterCheckboxField = CommonFilterFieldBase & {
  type: 'checkbox'
  trueValue?: string
  falseValue?: string
}

export type CommonFilterField =
  | CommonFilterInputField
  | CommonFilterSelectField
  | CommonFilterMultiSelectField
  | CommonFilterDateRangeField
  | CommonFilterRadioField
  | CommonFilterTextareaField
  | CommonFilterCheckboxField

export type CommonFilterDateRangeValue = {
  from?: string
  to?: string
}

export type CommonFilterValue = string | string[] | CommonFilterDateRangeValue

export type CommonFilterValues = Record<string, CommonFilterValue>

export type CommonFilterProps = {
  fields: CommonFilterField[]
  values: CommonFilterValues
  title?: string
  description?: string
  clearLabel?: string
  className?: string
  footer?: ReactNode
  headerActions?: ReactNode
  showHeaderClearButton?: boolean
  onChange: (key: string, value: CommonFilterValue, filters: CommonFilterValues) => void
  onClear: () => void
  gridClassName?: string
}
