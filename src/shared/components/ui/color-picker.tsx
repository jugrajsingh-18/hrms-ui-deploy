import { memo, useCallback, useEffect, useRef, useState } from 'react'

import { Input } from '@/shared/components/ui/input'
import { cn } from '@/shared/utils'

export type ColorPickerProps = {
  value: string
  onChange: (color: string) => void
  className?: string
  pickerAriaLabel?: string
  hexAriaLabel?: string
}

export const ColorPicker = memo(function ColorPicker({
  value,
  onChange,
  className,
  pickerAriaLabel = 'Choose color',
  hexAriaLabel = 'Color hex value',
}: ColorPickerProps) {
  const [localColor, setLocalColor] = useState(value)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setLocalColor(value)
  }, [value])

  const commitToParent = useCallback(
    (color: string) => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(() => {
        onChange(color)
      }, 80)
    },
    [onChange],
  )

  const handlePickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalColor(e.target.value)
    commitToParent(e.target.value)
  }

  const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalColor(e.target.value)
    if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
      onChange(e.target.value)
    }
  }

  const handlePointerUp = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    onChange(localColor)
  }

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <input
        type="color"
        value={localColor}
        onChange={handlePickerChange}
        onPointerUp={handlePointerUp}
        className="size-10 cursor-pointer rounded border border-border bg-transparent p-1"
        aria-label={pickerAriaLabel}
      />
      <Input
        value={localColor}
        onChange={handleHexChange}
        pattern="^#[0-9A-Fa-f]{6}$"
        maxLength={7}
        className="h-10 max-w-32 font-mono uppercase"
        aria-label={hexAriaLabel}
      />
      <span
        className="size-10 rounded-lg border border-border shadow-sm"
        style={{ backgroundColor: localColor }}
        aria-hidden="true"
      />
    </div>
  )
})
