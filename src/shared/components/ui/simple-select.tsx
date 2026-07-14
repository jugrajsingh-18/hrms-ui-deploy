import { useMemo, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'

import { Button } from '@/shared/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/popover'
import { cn } from '@/shared/utils'

export type SimpleSelectOption = {
  label: string
  value: string
  disabled?: boolean
}

type SimpleSelectProps = {
  value: string
  options: SimpleSelectOption[]
  placeholder: string
  disabled?: boolean
  className?: string
  triggerClassName?: string
  contentClassName?: string
  emptyMessage?: string
  onChange: (value: string) => void
}

export function SimpleSelect({
  value,
  options,
  placeholder,
  disabled = false,
  className,
  triggerClassName,
  contentClassName,
  emptyMessage = 'No options available.',
  onChange,
}: SimpleSelectProps) {
  const [open, setOpen] = useState(false)

  const selectedOption = useMemo(
    () => options.find((option) => option.value === value),
    [options, value],
  )

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className={cn('w-full', className)}>
        <PopoverTrigger
          render={
            <Button
              type="button"
              variant="outline"
              className={cn(
                'h-11 w-full justify-between rounded-xl px-3 text-sm font-normal',
                !selectedOption && 'text-muted-foreground',
                triggerClassName,
              )}
              disabled={disabled}
              aria-label={selectedOption?.label ?? placeholder}
            />
          }
        >
          <span className="min-w-0 truncate text-left">
            {selectedOption?.label ?? placeholder}
          </span>
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
        </PopoverTrigger>
      </div>

      <PopoverContent
        align="start"
        sideOffset={6}
        className={cn('w-[var(--anchor-width)] gap-1 p-1', contentClassName)}
      >
        <div className="max-h-64 overflow-y-auto">
          {options.length > 0 ? (
            options.map((option) => {
              const isSelected = option.value === value

              return (
                <button
                  key={option.value || '__empty__'}
                  type="button"
                  disabled={option.disabled}
                  onClick={() => {
                    onChange(option.value)
                    setOpen(false)
                  }}
                  className={cn(
                    'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors',
                    isSelected
                      ? 'bg-primary/10 text-foreground'
                      : 'text-foreground hover:bg-muted',
                    option.disabled && 'cursor-not-allowed opacity-50',
                  )}
                >
                  <span className="truncate">{option.label}</span>
                  <Check className={cn('size-4 shrink-0', isSelected ? 'opacity-100' : 'opacity-0')} />
                </button>
              )
            })
          ) : (
            <div className="px-3 py-2 text-sm text-muted-foreground">{emptyMessage}</div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
