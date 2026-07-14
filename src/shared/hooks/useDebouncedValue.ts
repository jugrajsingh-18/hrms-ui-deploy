import { useEffect, useRef, useState } from 'react'

export function useDebouncedValue<T>(
  value: T,
  delayMs: number,
  onDebouncedValue?: (value: T) => void,
): T {
  const [debouncedValue, setDebouncedValue] = useState(value)
  const onDebouncedValueRef = useRef(onDebouncedValue)

  useEffect(() => {
    onDebouncedValueRef.current = onDebouncedValue
  }, [onDebouncedValue])

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      onDebouncedValueRef.current?.(value)
      setDebouncedValue(value)
    }, delayMs)

    return () => window.clearTimeout(timeoutId)
  }, [delayMs, value])

  return debouncedValue
}
