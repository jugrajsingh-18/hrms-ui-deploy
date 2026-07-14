import { CalendarDays } from 'lucide-react'
import { useMemo } from 'react'
import { useHolidayCalendar } from '@/features/holiday'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { cn } from '@/shared/utils'
import {
  formatHolidayDateDisplay,
  formatHolidayDateLabel,
  formatHolidayDayOfWeek,
  getDaysUntilHoliday,
  toTodayIsoDate,
} from '../constants/upcomingHolidays'

export function UpcomingHolidaysCard() {
  const now = new Date()
  const currentYear = now.getFullYear()
  const nextYear = currentYear + 1
  const includeNextYear = now.getMonth() >= 10

  const {
    data: currentCalendar,
    isLoading: loadingCurrent,
    isError: errorCurrent,
  } = useHolidayCalendar(currentYear)
  const {
    data: nextCalendar,
    isLoading: loadingNext,
    isError: errorNext,
  } = useHolidayCalendar(includeNextYear ? nextYear : undefined)

  const isLoading = loadingCurrent || (includeNextYear && loadingNext)
  const isError = errorCurrent || (includeNextYear && errorNext)

  const upcoming = useMemo(() => {
    const today = toTodayIsoDate()
    const merged = [...(currentCalendar ?? []), ...(nextCalendar ?? [])]
    return merged
      .filter((holiday) => holiday.isActive && holiday.holidayDate.slice(0, 10) >= today)
      .sort((a, b) => a.holidayDate.localeCompare(b.holidayDate))
      .map((holiday) => ({
        id: holiday.id,
        date: holiday.holidayDate.slice(0, 10),
        name: holiday.name,
        dayOfWeek: formatHolidayDayOfWeek(holiday.holidayDate),
        isOptional: holiday.isOptional,
      }))
  }, [currentCalendar, nextCalendar])

  return (
    <Card className="flex max-h-[min(28rem,calc(100vh-16rem))] flex-col overflow-hidden border-border/70 bg-card/80">
      <CardHeader className="shrink-0 border-b border-border/60 pb-4">
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <CalendarDays className="size-4 text-primary" />
          Upcoming Holidays
        </CardTitle>
      </CardHeader>
      <CardContent className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-0">
        {isLoading ? (
          <p className="px-5 py-6 text-sm text-muted-foreground">Loading holidays…</p>
        ) : isError ? (
          <p className="px-5 py-6 text-sm text-muted-foreground">Unable to load holidays.</p>
        ) : upcoming.length === 0 ? (
          <p className="px-5 py-6 text-sm text-muted-foreground">No upcoming holidays.</p>
        ) : (
          <div className="divide-y divide-border/50">
            {upcoming.map((holiday, index) => {
              const daysUntil = getDaysUntilHoliday(holiday.date)
              const isNext = index === 0

              return (
                <div
                  key={holiday.id}
                  className={cn(
                    'flex flex-col gap-3 px-4 py-4 transition-colors sm:flex-row sm:items-center sm:justify-between sm:px-5',
                    isNext ? 'bg-primary/6' : 'hover:bg-muted/30',
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={cn(
                        'flex w-16 shrink-0 flex-col items-center rounded-lg border border-border/60 py-1.5',
                        isNext && 'border-primary/30 bg-primary/10',
                      )}
                    >
                      <p className="text-xs font-bold tracking-wide text-muted-foreground">
                        {formatHolidayDateLabel(holiday.date)}
                      </p>
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-medium text-foreground">{holiday.name}</p>
                        {holiday.isOptional ? (
                          <span className="text-xs text-muted-foreground">(optional)</span>
                        ) : null}
                      </div>
                      <div className="flex items-center gap-2">
                        <p className="text-xs text-muted-foreground">{holiday.dayOfWeek}</p>
                        <span className="text-[11px] text-muted-foreground/80">•</span>
                        <p className="text-xs text-muted-foreground">
                          {formatHolidayDateDisplay(holiday.date)}
                        </p>
                      </div>
                    </div>
                  </div>
                  {daysUntil <= 30 && (
                    <span className="self-start rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-400 sm:self-auto">
                      {daysUntil === 0 ? 'Today' : `${daysUntil} days`}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
