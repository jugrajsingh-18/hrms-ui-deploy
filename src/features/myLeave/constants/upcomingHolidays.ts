export type UpcomingHoliday = {
  id: string
  date: string
  name: string
  dayOfWeek: string
}

const parseDate = (dateStr: string): Date => new Date(`${dateStr.slice(0, 10)}T00:00:00`)

const formatDayOfWeek = (date: Date): string =>
  date.toLocaleDateString('en-GB', { weekday: 'long' })

const formatShortDate = (date: Date): string =>
  date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }).toUpperCase()

const formatDisplayDate = (date: Date): string =>
  date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })
    .replace(/\//g, '-')

export function getDaysUntilHoliday(dateStr: string): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const holiday = parseDate(dateStr)
  const diffMs = holiday.getTime() - today.getTime()
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)))
}

export function formatHolidayDateLabel(dateStr: string): string {
  return formatShortDate(parseDate(dateStr))
}

export function formatHolidayDayOfWeek(dateStr: string): string {
  return formatDayOfWeek(parseDate(dateStr))
}

export function formatHolidayDateDisplay(dateStr: string): string {
  return formatDisplayDate(parseDate(dateStr))
}

export function toTodayIsoDate(): string {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
