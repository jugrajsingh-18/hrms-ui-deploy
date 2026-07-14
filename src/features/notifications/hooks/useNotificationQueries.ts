import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { notificationsApi, type ListNotificationsQuery } from '../api/notifications'

export const notificationKeys = {
  all: ['notifications'] as const,
  list: (userId: string, query: Omit<ListNotificationsQuery, 'page'>) =>
    ['notifications', 'list', userId, query] as const,
  unreadSummary: (userId: string, query: Omit<ListNotificationsQuery, 'page' | 'limit'>) =>
    ['notifications', 'unread-summary', userId, query] as const,
}

type UseNotificationsOptions = {
  limit?: number
  isRead?: boolean
  fromDate?: string
  toDate?: string
}

export function useNotifications(userId: string | undefined, options?: UseNotificationsOptions) {
  const limit = options?.limit ?? 10
  const query = {
    limit,
    isRead: options?.isRead,
    fromDate: options?.fromDate,
    toDate: options?.toDate,
  } satisfies Omit<ListNotificationsQuery, 'page'>

  return useInfiniteQuery({
    queryKey: notificationKeys.list(userId ?? '', query),
    queryFn: ({ pageParam }) =>
      notificationsApi
        .findByUserId(userId!, {
          ...query,
          page: pageParam,
        })
        .then((response) => response.data),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const loadedCount = lastPage.page * lastPage.limit
      return loadedCount < lastPage.total ? lastPage.page + 1 : undefined
    },
    enabled: Boolean(userId),
  })
}

export function useUnreadNotificationsCount(
  userId: string | undefined,
  options?: Pick<UseNotificationsOptions, 'fromDate' | 'toDate'>,
) {
  const query = {
    limit: 1,
    isRead: false,
    fromDate: options?.fromDate,
    toDate: options?.toDate,
  } satisfies Omit<ListNotificationsQuery, 'page'>

  return useQuery({
    queryKey: notificationKeys.unreadSummary(userId ?? '', {
      isRead: false,
      fromDate: query.fromDate,
      toDate: query.toDate,
    }),
    queryFn: () => notificationsApi.findByUserId(userId!, query).then((response) => response.data.total),
    enabled: Boolean(userId),
  })
}
