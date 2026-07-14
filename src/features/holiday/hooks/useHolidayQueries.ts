import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { holidaysApi, type ListHolidaysQuery } from '../api/holiday.api'

export const holidayKeys = {
  all: ['holidays'] as const,
  list: (query: ListHolidaysQuery) => ['holidays', 'list', query] as const,
  detail: (id: string) => ['holidays', 'detail', id] as const,
  calendar: (year: number) => ['holidays', 'calendar', year] as const,
}

export function useHolidays(query: ListHolidaysQuery) {
  return useQuery({
    queryKey: holidayKeys.list(query),
    queryFn: () => holidaysApi.findAll(query).then((res) => res.data),
    placeholderData: keepPreviousData,
  })
}

export function useHoliday(id: string | undefined) {
  return useQuery({
    queryKey: holidayKeys.detail(id!),
    queryFn: () => holidaysApi.findById(id!).then((res) => res.data),
    enabled: !!id,
  })
}

export function useHolidayCalendar(year: number | undefined) {
  return useQuery({
    queryKey: holidayKeys.calendar(year!),
    queryFn: () => holidaysApi.getCalendar(year!).then((res) => res.data),
    enabled: !!year,
  })
}
