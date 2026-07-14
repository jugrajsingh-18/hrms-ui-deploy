import { cn } from '@/shared/utils'

export type HolidayStatus = 'Active' | 'Inactive'

type HolidayStatusBadgeProps = {
  status: HolidayStatus
  onClick?: () => void
}

export function HolidayStatusBadge({
  status,
  onClick,
}: HolidayStatusBadgeProps) {
  const isActive = status === 'Active'

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex cursor-pointer items-center gap-2 rounded-md px-2 py-1 transition-colors',
        'hover:bg-muted focus:outline-none focus:ring-2 focus:ring-ring/30',
      )}
    >
      <span
        className={cn(
          'h-3 w-3 rounded-full',
          isActive ? 'bg-emerald-400' : 'bg-slate-500',
        )}
      />

      <span
        className={cn(
          'text-sm font-semibold',
          isActive ? 'text-emerald-400' : 'text-slate-400',
        )}
      >
        {status}
      </span>
    </button>
  )
}