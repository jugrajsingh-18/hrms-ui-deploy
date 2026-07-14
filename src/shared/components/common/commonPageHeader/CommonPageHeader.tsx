import { useCallback, useMemo, useState } from 'react'
import {
  Bell,
  Calendar,
  Check,
  ChevronDown,
  Gift,
  LogOut,
  Megaphone,
  Moon,
  Sun,
  Ticket,
  type LucideIcon,
} from 'lucide-react'

import { Button } from '@/shared/components/ui/button'
import { Switch } from '@/shared/components/ui/switch'
import type { CommonPageHeaderProps } from './commonPageHeader.types'
import { useTheme } from '@/shared/hooks/useTheme'
import { useAuth, authApi } from '@/features/auth'
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useMarkNotificationUnread,
  useNotifications,
  useUnreadNotificationsCount,
  type NotificationResponseDto,
} from '@/features/notifications'
import { useNavigate } from 'react-router-dom'
import { ConfirmDialog } from '../../ui/confirm-dialog'
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../../ui/tooltip'

type NotificationDisplayConfig = {
  icon: LucideIcon
  iconClassName: string
}

const notificationDisplayMap: Record<string, NotificationDisplayConfig> = {
  CANDIDATE_ASSIGNED: {
    icon: Bell,
    iconClassName: 'bg-sky-500/15 text-sky-500',
  },
  COMMENT_MENTIONED: {
    icon: Megaphone,
    iconClassName: 'bg-violet-500/15 text-violet-500',
  },
  SECURE_ACCESS_GRANTED: {
    icon: Check,
    iconClassName: 'bg-emerald-500/15 text-emerald-500',
  },
  STAGE_UPDATED: {
    icon: Ticket,
    iconClassName: 'bg-amber-500/15 text-amber-500',
  },
  BOARD_ASSIGNEE_ADDED: {
    icon: Gift,
    iconClassName: 'bg-indigo-500/15 text-indigo-500',
  },
}

function getNotificationDisplay(type: string): NotificationDisplayConfig {
  return (
    notificationDisplayMap[type] ?? {
      icon: Bell,
      iconClassName: 'bg-rose-500/15 text-rose-500',
    }
  )
}

function formatNotificationTime(createdAt: string) {
  const createdDate = new Date(createdAt)
  const now = new Date()
  const diffMs = now.getTime() - createdDate.getTime()

  if (Number.isNaN(createdDate.getTime()) || diffMs < 0) {
    return createdAt
  }

  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour

  if (diffMs < minute) {
    return 'Just now'
  }

  if (diffMs < hour) {
    return `${Math.floor(diffMs / minute)}m ago`
  }

  if (diffMs < day) {
    return `${Math.floor(diffMs / hour)}h ago`
  }

  if (diffMs < day * 2) {
    return 'Yesterday'
  }

  if (diffMs < day * 7) {
    return `${Math.floor(diffMs / day)} days ago`
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: now.getFullYear() === createdDate.getFullYear() ? undefined : 'numeric',
  }).format(createdDate)
}

function isWithinLast30Days(createdAt: string) {
  const createdDate = new Date(createdAt)

  if (Number.isNaN(createdDate.getTime())) {
    return false
  }

  const thirtyDaysInMs = 30 * 24 * 60 * 60 * 1000
  return Date.now() - createdDate.getTime() <= thirtyDaysInMs
}

function resolveNotificationLink(linkUrl: string | null | undefined) {
  if (!linkUrl) {
    return null
  }

  if (linkUrl.startsWith('http://') || linkUrl.startsWith('https://')) {
    return linkUrl
  }

  return linkUrl.startsWith('/') ? linkUrl : `/${linkUrl}`
}

export function CommonPageHeader({ title, subtitle, icon }: CommonPageHeaderProps) {
  const [profileOpen, setProfileOpen] = useState(false)
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [showUnreadOnly, setShowUnreadOnly] = useState(false)

  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const userId = user?.id
  const dateRange = useMemo(() => {
    const now = new Date()
    const fromDate = new Date(now)
    fromDate.setDate(now.getDate() - 30)

    return {
      fromDate: fromDate.toISOString(),
      toDate: now.toISOString(),
    }
  }, [])
  const {
    data: notificationPages,
    isLoading: notificationsLoading,
    isError: notificationsError,
    refetch: refetchNotifications,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useNotifications(userId, {
    limit: 10,
    isRead: showUnreadOnly ? false : undefined,
    fromDate: dateRange.fromDate,
    toDate: dateRange.toDate,
  })
  const { data: unreadNotificationCount = 0 } = useUnreadNotificationsCount(userId, dateRange)
  const markNotificationRead = useMarkNotificationRead(userId)
  const markNotificationUnread = useMarkNotificationUnread(userId)
  const markAllNotificationsRead = useMarkAllNotificationsRead(userId)

  const displayName = user?.fullName || (user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : '') || user?.username || user?.workEmail || ''

  const handleLogout = useCallback(async () => {
    setLoggingOut(true)
    try {
      await authApi.logout()
    } catch {
      // best-effort
    } finally {
      logout()
      setLoggingOut(false)
      setLogoutConfirmOpen(false)
      navigate('/login')
    }
  }, [logout, navigate])

  const today = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date())

  const { toggleTheme, theme } = useTheme()
  const notifications = useMemo(
    () => notificationPages?.pages.flatMap((page) => page.items) ?? [],
    [notificationPages],
  )
  const totalNotifications = notificationPages?.pages[0]?.total ?? 0
  const notificationItems = useMemo(
    () =>
      notifications.map((notification) => ({
        ...notification,
        ...getNotificationDisplay(notification.type),
        timeLabel: formatNotificationTime(notification.createdAt),
      })),
    [notifications],
  )
  const recentNotificationItems = useMemo(
    () =>
      notificationItems.filter((notification) => isWithinLast30Days(notification.createdAt)),
    [notificationItems],
  )
  const unreadCount = unreadNotificationCount

  const handleNotificationScroll = useCallback(
    (event: React.UIEvent<HTMLDivElement>) => {
      if (!hasNextPage || isFetchingNextPage) {
        return
      }

      const target = event.currentTarget
      const distanceFromBottom = target.scrollHeight - target.scrollTop - target.clientHeight
      if (distanceFromBottom < 60) {
        void fetchNextPage()
      }
    },
    [fetchNextPage, hasNextPage, isFetchingNextPage],
  )

  const handleNotificationClick = useCallback(
    async (notification: NotificationResponseDto) => {
      if (!notification.isRead && !markNotificationRead.isPending) {
        await markNotificationRead.mutateAsync(notification.id)
      }

      const target = resolveNotificationLink(notification.linkUrl)
      if (!target) {
        return
      }

      window.open(target, '_blank', 'noopener,noreferrer')
    },
    [markNotificationRead],
  )

  const handleNotificationToggle = useCallback(
    async (event: React.MouseEvent<HTMLButtonElement>, notification: NotificationResponseDto) => {
      event.stopPropagation()

      if (notification.isRead) {
        if (!markNotificationUnread.isPending) {
          await markNotificationUnread.mutateAsync(notification.id)
        }
        return
      }

      if (!markNotificationRead.isPending) {
        await markNotificationRead.mutateAsync(notification.id)
      }
    },
    [markNotificationRead, markNotificationUnread],
  )

  return (
    <TooltipProvider>
      <header className="sticky top-0 z-30 border-b border-border bg-card px-4 py-2 sm:px-4 lg:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            {icon ? (
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-violet-500/20 bg-violet-500/10 text-violet-600 dark:text-violet-300">
                {icon}
              </span>
            ) : null}
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-foreground">{title}</p>
              {subtitle ? (
                <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="size-4" />
              <span>{today}</span>
            </div>

            <Tooltip>
              <TooltipTrigger
                delay={0}
                render={
                  <Button
                    variant="outline"
                    size="icon-lg"
                    onClick={toggleTheme}
                    className="cursor-pointer"
                  />
                }
              >
                {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
              </TooltipTrigger>
              <TooltipContent>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</TooltipContent>
            </Tooltip>

            <Popover>
              <Tooltip>
                <TooltipTrigger
                  delay={0}
                  render={
                    <PopoverTrigger
                      render={
                        <Button
                          variant="outline"
                          size="icon-lg"
                          className="relative cursor-pointer"
                          aria-label="Open notifications"
                        />
                      }
                    />
                  }
                >
                  <Bell className="size-4" />
                  {unreadCount > 0 ? (
                    <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold leading-none text-white ring-2 ring-card">
                      {unreadCount}
                    </span>
                  ) : null}
                </TooltipTrigger>
                <TooltipContent>Notifications</TooltipContent>
              </Tooltip>
              <PopoverContent
                align="end"
                sideOffset={8}
                className="w-[min(calc(100vw-2rem),22rem)] gap-0 overflow-hidden p-0"
              >
                <div className="flex items-center justify-between border-b border-border px-4 py-3">
                  <p className="text-sm font-semibold text-foreground">Notifications</p>
                  <button
                    type="button"
                    onClick={() => markAllNotificationsRead.mutate()}
                    disabled={unreadCount === 0 || markAllNotificationsRead.isPending}
                    className="cursor-pointer text-xs font-medium text-primary transition hover:text-primary/80 disabled:pointer-events-none disabled:opacity-50"
                  >
                    {markAllNotificationsRead.isPending ? 'Marking...' : 'Mark all read'}
                  </button>
                </div>

                <div className="flex items-center justify-between border-b border-border px-4 py-3">
                  <span className="text-sm text-foreground">Only show unread</span>
                  <Switch
                    checked={showUnreadOnly}
                    onCheckedChange={(checked) => setShowUnreadOnly(Boolean(checked))}
                    aria-label="Only show unread notifications"
                  />
                </div>

                <div className="max-h-[20rem] overflow-y-auto" onScroll={handleNotificationScroll}>
                  {notificationsLoading ? (
                    <div className="px-4 py-6 text-center text-sm text-muted-foreground">
                      Loading notifications...
                    </div>
                  ) : notificationsError ? (
                    <div className="space-y-3 px-4 py-6 text-center">
                      <p className="text-sm text-muted-foreground">
                        Unable to load notifications right now.
                      </p>
                      <Button variant="outline" size="sm" onClick={() => refetchNotifications()}>
                        Retry
                      </Button>
                    </div>
                  ) : recentNotificationItems.length === 0 ? (
                    <div className="px-4 py-6 text-center text-sm text-muted-foreground">
                      No notifications from the last 30 days.
                    </div>
                  ) : (
                    <>
                      {recentNotificationItems.map((notification) => {
                        const NotificationIcon = notification.icon

                        return (
                          <div
                            key={notification.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => void handleNotificationClick(notification)}
                            onKeyDown={(event) => {
                              if (event.key === 'Enter' || event.key === ' ') {
                                event.preventDefault()
                                void handleNotificationClick(notification)
                              }
                            }}
                            className={`flex w-full items-start gap-3 border-b border-border px-4 py-3 text-left transition hover:bg-accent/40 focus:outline-none focus:ring-1 focus:ring-ring last:border-b-0 ${
                              !notification.isRead ? 'bg-primary/5' : ''
                            }`}
                          >
                            <span
                              className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg ${notification.iconClassName}`}
                            >
                              <NotificationIcon className="size-4" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-semibold leading-5 text-foreground">
                                {notification.subject}
                              </span>
                              <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                                {notification.body}
                              </span>
                              <span className="mt-1 block text-xs text-muted-foreground">
                                {notification.timeLabel}
                              </span>
                            </span>
                            <button
                              type="button"
                              aria-label={
                                notification.isRead
                                  ? 'Mark notification as unread'
                                  : 'Mark notification as read'
                              }
                              title={
                                notification.isRead
                                  ? 'Mark notification as unread'
                                  : 'Mark notification as read'
                              }
                              onClick={(event) => void handleNotificationToggle(event, notification)}
                              className={`mt-2 size-3 shrink-0 rounded-full border transition hover:scale-110 ${
                                notification.isRead
                                  ? 'border-muted-foreground/50 bg-transparent'
                                  : 'border-primary bg-primary'
                              }`}
                            />
                          </div>
                        )
                      })}

                      {isFetchingNextPage ? (
                        <div className="px-4 py-4 text-center text-xs text-muted-foreground">
                          Loading more notifications...
                        </div>
                      ) : null}

                      {!hasNextPage || recentNotificationItems.length >= totalNotifications ? (
                        <div className="px-4 py-4 text-center text-xs text-muted-foreground">
                          That&apos;s all your notifications from the last 30 days.
                        </div>
                      ) : null}
                    </>
                  )}
                </div>
              </PopoverContent>
            </Popover>

            <Popover open={profileOpen} onOpenChange={setProfileOpen}>
              <Tooltip>
                <TooltipTrigger
                  delay={0}
                  render={
                    <PopoverTrigger
                      render={
                        <button
                          type="button"
                          className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-left transition hover:bg-muted"
                        />
                      }
                    />
                  }
                >
                  <span className="flex size-9 items-center justify-center rounded-full bg-indigo-500 text-sm font-bold text-white">
                    {displayName
                      ? `${displayName.charAt(0).toUpperCase()}${displayName.split(' ')[1]?.charAt(0).toUpperCase() || ''}`
                      : 'U'}
                  </span>
                  <span className="hidden min-w-0 sm:block">
                    <span className="block truncate text-sm font-semibold text-foreground">
                      {displayName || 'User'}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {user?.isSuperAdmin ? 'Super admin' : 'Employee'}
                    </span>
                  </span>
                  <ChevronDown className="size-4 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent>Profile</TooltipContent>
              </Tooltip>

              <PopoverContent align="end" sideOffset={8} className="w-48 gap-0 overflow-hidden p-1">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false)
                    setLogoutConfirmOpen(true)
                  }}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-sm text-destructive hover:bg-muted"
                >
                  <LogOut className="size-4" />
                  Logout
                </button>
              </PopoverContent>
            </Popover>
          </div>
        </div>
        <ConfirmDialog
          open={logoutConfirmOpen}
          title="Confirm Logout"
          message="Are you sure you want to logout?"
          confirmLabel="Logout"
          variant="destructive"
          loading={loggingOut}
          onConfirm={handleLogout}
          onCancel={() => setLogoutConfirmOpen(false)}
        />
      </header>
    </TooltipProvider>
  )
}
