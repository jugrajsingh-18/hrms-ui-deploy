import { memo, useLayoutEffect, useRef, useState } from 'react'
import { cn } from '@/shared/utils'

export type TruncatedTextProps = {
  children: string
  className?: string
}

export const TruncatedText = memo(function TruncatedText({
  children,
  className,
}: TruncatedTextProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const [title, setTitle] = useState<string>()

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return

    const updateTitle = () => {
      setTitle(element.scrollWidth > element.clientWidth ? children : undefined)
    }

    updateTitle()
    const observer = new ResizeObserver(updateTitle)
    observer.observe(element)
    return () => observer.disconnect()
  }, [children])

  return (
    <span ref={ref} title={title} className={cn('block min-w-0 truncate', className)}>
      {children}
    </span>
  )
})
