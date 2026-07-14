import { type ErrorResponseDto } from '@/api/hrmsApi'
import { hrmsApi } from '@/api/hrmsClient'

export type NotificationResponseDto = {
  id: string
  eventId: string
  recipientUserId: string
  type: string
  subject: string
  body: string
  linkUrl?: string | null
  isRead: boolean
  readAt?: string | null
  createdAt: string
}

export type NotificationListResponseDto = {
  items: NotificationResponseDto[]
  unreadCount: number
  page: number
  limit: number
  total: number
}

export type ListNotificationsQuery = {
  page?: number
  limit?: number
  isRead?: boolean
  type?: string
  fromDate?: string
  toDate?: string
}

export type NotificationMarkResponseDto = {
  id: string
  isRead: boolean
  readAt?: string | null
}

export type NotificationMarkAllReadResponseDto = {
  updatedCount: number
}

export const notificationsApi = {
  findByUserId: (userId: string, query?: ListNotificationsQuery) =>
    hrmsApi.request<NotificationListResponseDto, ErrorResponseDto>({
      path: `/notifications/user/${userId}`,
      method: 'GET',
      secure: true,
      format: 'json',
      query,
    }),

  markRead: (id: string) =>
    hrmsApi.request<NotificationMarkResponseDto, ErrorResponseDto>({
      path: `/notifications/${id}/read`,
      method: 'PATCH',
      secure: true,
      format: 'json',
    }),

  markUnread: (id: string) =>
    hrmsApi.request<NotificationMarkResponseDto, ErrorResponseDto>({
      path: `/notifications/${id}/unread`,
      method: 'PATCH',
      secure: true,
      format: 'json',
    }),

  markAllRead: (userId: string) =>
    hrmsApi.request<NotificationMarkAllReadResponseDto, ErrorResponseDto>({
      path: `/notifications/${userId}/all/read`,
      method: 'PATCH',
      secure: true,
      format: 'json',
    }),
}
