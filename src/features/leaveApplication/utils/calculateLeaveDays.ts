const isWeekend = (date: Date): boolean => {
  const day = date.getUTCDay()
  return day === 0 || day === 6
}

const toUtcDate = (value: string): Date => new Date(`${value}T00:00:00.000Z`)

const formatDate = (date: Date): string => date.toISOString().slice(0, 10)

/**
 * Mirrors backend LeaveDayCalculationService — business days with optional sandwich.
 * holidayDates should be active, non-optional holidays only (YYYY-MM-DD).
 */
export function calculateLeaveDays(input: {
  fromDate: string
  toDate: string
  isHalfDay: boolean
  sandwichRule: boolean
  holidayDates?: string[]
}): number {
  if (!input.fromDate || !input.toDate || input.toDate < input.fromDate) {
    return 0
  }

  if (input.isHalfDay) {
    if (!input.sandwichRule) {
      const holidays = new Set(input.holidayDates ?? [])
      const from = toUtcDate(input.fromDate)
      if (isWeekend(from) || holidays.has(input.fromDate)) {
        return 0
      }
    }
    return 0.5
  }

  const holidays = new Set(input.holidayDates ?? [])
  const from = toUtcDate(input.fromDate)
  const to = toUtcDate(input.toDate)

  let days = 0
  const cursor = new Date(from)

  while (cursor <= to) {
    const key = formatDate(cursor)
    const weekend = isWeekend(cursor)
    const holiday = holidays.has(key)

    if (!weekend && !holiday) {
      days += 1
    } else if (input.sandwichRule) {
      days += 1
    }

    cursor.setUTCDate(cursor.getUTCDate() + 1)
  }

  return Math.round(days * 10) / 10
}

export function normalizeHolidayDate(value: string | Date): string {
  if (typeof value === 'string') {
    return value.slice(0, 10)
  }
  return value.toISOString().slice(0, 10)
}
