import { useMutation, useQueryClient, type InfiniteData } from '@tanstack/react-query'
import { getApiErrorMessage } from '@/api/hrmsClient'
import { toastService } from '@/shared/services/toast.service'
import {
  notificationsApi,
  type NotificationListResponseDto,
  type NotificationMarkAllReadResponseDto,
  type NotificationMarkResponseDto,
} from '../api/notifications'
import { notificationKeys } from './useNotificationQueries'

function updateNotificationState(
  current: InfiniteData<NotificationListResponseDto, number> | undefined,
  payload: NotificationMarkResponseDto,
) {
  if (!current) {
    return current
  }

  return {
    ...current,
    pages: current.pages.map((page) => ({
      ...page,
      items: page.items.map((notification) =>
        notification.id === payload.id
          ? {
              ...notification,
              isRead: payload.isRead,
              readAt: payload.readAt ?? null,
            }
          : notification,
      ),
    })),
  }
}

export function useMarkNotificationRead(userId: string | undefined) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => notificationsApi.markRead(id).then((response) => response.data),
    onSuccess: (data) => {
      if (!userId) {
        return
      }

      queryClient.setQueriesData<InfiniteData<NotificationListResponseDto, number>>(
        { queryKey: ['notifications', 'list'] },
        (current) => updateNotificationState(current, data),
      )
      queryClient.invalidateQueries({ queryKey: ['notifications', 'list'] })
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread-summary'] })
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to mark notification as read'))
    },
  })
}

export function useMarkNotificationUnread(userId: string | undefined) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => notificationsApi.markUnread(id).then((response) => response.data),
    onSuccess: (data) => {
      if (!userId) {
        return
      }

      queryClient.setQueriesData<InfiniteData<NotificationListResponseDto, number>>(
        { queryKey: ['notifications', 'list'] },
        (current) => updateNotificationState(current, data),
      )
      queryClient.invalidateQueries({ queryKey: ['notifications', 'list'] })
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread-summary'] })
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to mark notification as unread'))
    },
  })
}

export function useMarkAllNotificationsRead(userId: string | undefined) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => notificationsApi.markAllRead(userId!).then((response) => response.data),
    onSuccess: (_data: NotificationMarkAllReadResponseDto) => {
      if (!userId) {
        return
      }

      queryClient.invalidateQueries({ queryKey: ['notifications', 'list'] })
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread-summary'] })
    },
    onError: (error) => {
      toastService.error(getApiErrorMessage(error, 'Unable to mark all notifications as read'))
    },
  })
}
