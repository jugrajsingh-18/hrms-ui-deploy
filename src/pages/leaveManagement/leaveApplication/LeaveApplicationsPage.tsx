import { useMemo, useState } from 'react'
import {
  type LeaveApplicationResponseDto,
  type ListLeaveApplicationsQuery,
  type LeaveApplicationStatus,
  useLeaveApplications,
  useApproveLeaveApplication,
  useRejectLeaveApplication,
  canApproveLeaveApplication,
  canRejectLeaveApplication,
  LEAVE_APPLICATION_APPROVE_PERMISSION,
  LEAVE_APPLICATION_READ_ALL_PERMISSION,
} from '@/features/leaveApplication'
import { useLeaveTypes } from '@/features/leaveType'
import { useAuth } from '@/features/auth'
import { permissionsApi } from '@/features/auth/api/permissions'
import { getInitials } from '@/features/leaveBalance'
import { CommonFilter } from '@/shared/components/common/commonFilter/CommonFilter'
import type {
  CommonFilterField,
  CommonFilterValues,
} from '@/shared/components/common/commonFilter/commonFilter.types'
import { CommonTable } from '@/shared/components/common/commonTable/CommonTable'
import type {
  CommonTableColumn,
  CommonTableSorting,
} from '@/shared/components/common/commonTable/commonTable.types'
import { Button } from '@/shared/components/ui/button'
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog'
import { Textarea } from '@/shared/components/ui/textarea'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { cn } from '@/shared/utils'
import { useQuery } from '@tanstack/react-query'
import { Ban, Check, Clock, Eye, Filter, Search, X, type LucideIcon } from 'lucide-react'
import { LeaveApplicationDetailDrawer } from './LeaveApplicationDetailDrawer'

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const
const SEARCH_DEBOUNCE_MS = 400

const initialFilters = {
  search: '',
  status: '',
  leaveTypeId: '',
} satisfies CommonFilterValues

const sortableColumnMap: Record<string, ListLeaveApplicationsQuery['sortBy']> = {
  employee: 'employeeName',
  dates: 'fromDate',
  days: 'numberOfDays',
  status: 'status',
  createdAt: 'createdAt',
}

const statusClassMap: Record<LeaveApplicationStatus, string> = {
  pending: 'bg-amber-500/15 text-amber-700 border-amber-500/40 dark:text-amber-300',
  approved: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/40 dark:text-emerald-300',
  rejected: 'bg-rose-500/15 text-rose-700 border-rose-500/40 dark:text-rose-300',
  cancelled: 'bg-slate-500/15 text-slate-700 border-slate-500/40 dark:text-slate-300',
}

const statusTabOptions: Array<{ value: '' | LeaveApplicationStatus; label: string }> = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'cancelled', label: 'Cancelled' },
]

const avatarColors = [
  'bg-teal-500',
  'bg-violet-500',
  'bg-blue-500',
  'bg-rose-500',
  'bg-amber-500',
  'bg-emerald-500',
  'bg-indigo-500',
  'bg-cyan-500',
] as const

const summaryCardConfig: Record<
  LeaveApplicationStatus,
  { label: string; icon: LucideIcon; iconWrapClass: string; showMonth?: boolean }
> = {
  pending: {
    label: 'Pending',
    icon: Clock,
    iconWrapClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
  },
  approved: {
    label: 'Approved',
    icon: Check,
    iconWrapClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
    showMonth: true,
  },
  rejected: {
    label: 'Rejected',
    icon: X,
    iconWrapClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-400',
    showMonth: true,
  },
  cancelled: {
    label: 'Cancelled',
    icon: Ban,
    iconWrapClass: 'bg-slate-500/15 text-slate-700 dark:text-slate-400',
  },
}

const getAvatarColor = (name: string): string => {
  let hash = 0
  for (let index = 0; index < name.length; index += 1) {
    hash = name.charCodeAt(index) + ((hash << 5) - hash)
  }
  return avatarColors[Math.abs(hash) % avatarColors.length]
}

const getContrastTextColor = (hex: string): string => {
  const normalized = hex.replace('#', '')
  if (normalized.length !== 6) {
    return '#ffffff'
  }

  const red = Number.parseInt(normalized.slice(0, 2), 16)
  const green = Number.parseInt(normalized.slice(2, 4), 16)
  const blue = Number.parseInt(normalized.slice(4, 6), 16)
  const luminance = (0.299 * red + 0.587 * green + 0.114 * blue) / 255

  return luminance > 0.62 ? '#0f172a' : '#ffffff'
}

const formatDateRange = (fromDate: string, toDate: string): string => {
  const from = new Date(fromDate)
  const to = new Date(toDate)
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
    return `${fromDate} - ${toDate}`
  }

  const fromLabel = from.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
  const toLabel = to.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })

  if (fromDate === toDate) {
    return fromLabel
  }

  return `${fromLabel} – ${toLabel}`
}

type LeaveTypeBadgeProps = {
  name: string
  colorHex?: string
}

function LeaveTypeBadge({ name, colorHex }: LeaveTypeBadgeProps) {
  const color = colorHex ?? '#64748b'
  const textColor = getContrastTextColor(color)

  return (
    <span
      className="inline-flex max-w-full items-center rounded-full px-2.5 py-1 text-xs font-semibold"
      style={{ backgroundColor: color, color: textColor }}
      title={name}
    >
      <span className="truncate">{name}</span>
    </span>
  )
}

type PendingTableAction =
  | { type: 'approve'; application: LeaveApplicationResponseDto }
  | { type: 'reject'; application: LeaveApplicationResponseDto }

export function LeaveApplicationsPage() {
  const { user } = useAuth()
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZE_OPTIONS)[number]>(10)
  const [sorting, setSorting] = useState<CommonTableSorting | null>(null)
  const [filters, setFilters] = useState<CommonFilterValues>(initialFilters)
  const [showFilters, setShowFilters] = useState(false)
  const [selected, setSelected] = useState<LeaveApplicationResponseDto | null>(null)
  const [pendingAction, setPendingAction] = useState<PendingTableAction | null>(null)
  const [reviewerComments, setReviewerComments] = useState('')

  const approveMutation = useApproveLeaveApplication()
  const rejectMutation = useRejectLeaveApplication()
  const currentMonth = new Date().toLocaleDateString('en-GB', { month: 'short' })

  const { data: permissionsData } = useQuery({
    queryKey: ['permissions', 'current-user'],
    queryFn: () => permissionsApi.getCurrentUserPermissions().then((res) => res.data),
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
  })

  const actor = useMemo(
    () => ({
      id: user?.id ?? '',
      isSuperAdmin: user?.isSuperAdmin === true,
      canReadAll:
        user?.isSuperAdmin === true ||
        (permissionsData?.permissionKeys.includes(LEAVE_APPLICATION_READ_ALL_PERMISSION) ?? false),
      canApprove:
        user?.isSuperAdmin === true ||
        (permissionsData?.permissionKeys.includes(LEAVE_APPLICATION_APPROVE_PERMISSION) ?? false),
    }),
    [permissionsData?.permissionKeys, user?.id, user?.isSuperAdmin],
  )

  const debouncedSearch = useDebouncedValue(
    typeof filters.search === 'string' ? filters.search.trim() : '',
    SEARCH_DEBOUNCE_MS,
    () => setPage(1),
  )

  const activeStatus = (filters.status || '') as '' | LeaveApplicationStatus
  const activeLeaveTypeId = typeof filters.leaveTypeId === 'string' ? filters.leaveTypeId : ''

  const { data: leaveTypesData } = useLeaveTypes({
    page: 1,
    limit: 100,
    isActive: true,
    includeInactive: false,
    sortBy: 'name',
    sortOrder: 'asc',
  })

  const filterFields = useMemo<CommonFilterField[]>(
    () => [
      {
        key: 'search',
        label: 'Search',
        type: 'search',
        placeholder: 'Search by email',
        colSpan: 2,
      },
      {
        key: 'leaveTypeId',
        label: 'Leave Type',
        type: 'select',
        options: [
          { label: 'All leave types', value: '' },
          ...(leaveTypesData?.data ?? []).map((leaveType) => ({
            label: leaveType.name,
            value: leaveType.id,
          })),
        ],
      },
      {
        key: 'status',
        label: 'Status',
        type: 'select',
        options: [
          { label: 'All statuses', value: '' },
          { label: 'Pending', value: 'pending' },
          { label: 'Approved', value: 'approved' },
          { label: 'Rejected', value: 'rejected' },
          { label: 'Cancelled', value: 'cancelled' },
        ],
      },
    ],
    [leaveTypesData?.data],
  )

  const query = useMemo<ListLeaveApplicationsQuery>(
    () => ({
      page,
      limit: pageSize,
      search: debouncedSearch || undefined,
      leaveTypeId: activeLeaveTypeId || undefined,
      status: (filters.status || undefined) as LeaveApplicationStatus | undefined,
      sortBy: sorting ? sortableColumnMap[sorting.columnId] : 'createdAt',
      sortOrder: sorting?.direction ?? 'desc',
    }),
    [activeLeaveTypeId, debouncedSearch, filters.status, page, pageSize, sorting],
  )

  const { data, isLoading } = useLeaveApplications(query)

  const items = data?.data ?? []
  const totalItems = data?.total ?? 0
  const totalPages = data?.totalPages ?? 1

  const statusCounts = data?.statusCounts ?? {
    pending: 0,
    approved: 0,
    rejected: 0,
    cancelled: 0,
  }

  const handleStatusTabChange = (status: '' | LeaveApplicationStatus) => {
    setFilters((prev) => ({ ...prev, status }))
    setPage(1)
  }

  const isActionPending = approveMutation.isPending || rejectMutation.isPending

  const resetPendingAction = () => {
    setPendingAction(null)
    setReviewerComments('')
  }

  const closePendingAction = () => {
    if (isActionPending) {
      return
    }

    resetPendingAction()
  }

  const handleConfirmAction = async () => {
    if (!pendingAction) {
      return
    }

    if (pendingAction.type === 'approve') {
      await approveMutation.mutateAsync({
        id: pendingAction.application.id,
        data: reviewerComments.trim() ? { reviewerComments: reviewerComments.trim() } : undefined,
      })
    } else {
      await rejectMutation.mutateAsync({
        id: pendingAction.application.id,
        data: reviewerComments.trim() ? { reviewerComments: reviewerComments.trim() } : undefined,
      })
    }

    resetPendingAction()
  }

  const columns = useMemo<CommonTableColumn<LeaveApplicationResponseDto>[]>(
    () => [
      {
        id: 'employee',
        header: 'Employee',
        sortable: true,
        getSortValue: (row) => row.employee?.fullName ?? '',
        className: 'w-[20%]',
        cellClassName: 'px-5',
        render: (row) => {
          const fullName = row.employee?.fullName ?? '-'
          const initials = fullName === '-' ? '?' : getInitials(fullName)

          return (
            <div className="flex items-center gap-3">
              <span
                className={cn(
                  'flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white',
                  getAvatarColor(fullName),
                )}
              >
                {initials}
              </span>
              <div className="min-w-0">
                <p className="truncate font-medium text-foreground">{fullName}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {row.employee?.employeeCode ?? row.employee?.workEmail ?? '-'}
                </p>
              </div>
            </div>
          )
        },
      },
      {
        id: 'policy',
        header: 'Leave Type',
        className: 'w-[14%]',
        cellClassName: 'px-5',
        render: (row) => (
          <LeaveTypeBadge name={row.leaveType?.name ?? '-'} colorHex={row.leaveType?.colorHex} />
        ),
      },
      {
        id: 'dates',
        header: 'Dates',
        sortable: true,
        getSortValue: (row) => row.fromDate,
        className: 'w-[14%]',
        cellClassName: 'px-5',
        render: (row) => (
          <p className="whitespace-nowrap text-sm text-foreground">
            {formatDateRange(row.fromDate, row.toDate)}
          </p>
        ),
      },
      {
        id: 'days',
        header: 'Days',
        sortable: true,
        getSortValue: (row) => row.numberOfDays,
        className: 'w-[8%]',
        cellClassName: 'px-5',
        render: (row) => (
          <span className="text-sm font-medium text-foreground">{row.numberOfDays}</span>
        ),
      },
      {
        id: 'reason',
        header: 'Reason',
        className: 'w-[22%]',
        cellClassName: 'px-5',
        render: (row) => (
          <p className="truncate text-sm text-muted-foreground" title={row.reason}>
            {row.reason}
          </p>
        ),
      },
      {
        id: 'status',
        header: 'Status',
        sortable: true,
        getSortValue: (row) => row.status,
        className: 'w-[10%]',
        cellClassName: 'px-5',
        render: (row) => (
          <span
            className={cn(
              'inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize',
              statusClassMap[row.status],
            )}
          >
            {row.status}
          </span>
        ),
      },
      {
        id: 'actions',
        header: 'Actions',
        className: 'w-[16%]',
        headerClassName: 'text-right',
        cellClassName: 'px-5 text-right',
        render: (row) => {
          const canApprove = canApproveLeaveApplication(row, actor)
          const canReject = canRejectLeaveApplication(row, actor)
          const employeeName = row.employee?.fullName ?? 'employee'

          return (
            <div className="flex items-center justify-end gap-1.5">
              {canApprove ? (
                <Button
                  variant="outline"
                  size="icon-sm"
                  className="border-emerald-500/40 text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400"
                  aria-label={`Approve leave for ${employeeName}`}
                  disabled={isActionPending}
                  onClick={() => {
                    setReviewerComments('')
                    setPendingAction({ type: 'approve', application: row })
                  }}
                >
                  <Check className="size-4" />
                </Button>
              ) : null}
              {canReject ? (
                <Button
                  variant="outline"
                  size="icon-sm"
                  className="border-rose-500/40 text-rose-700 hover:bg-rose-500/10 dark:text-rose-400"
                  aria-label={`Reject leave for ${employeeName}`}
                  disabled={isActionPending}
                  onClick={() => {
                    setReviewerComments('')
                    setPendingAction({ type: 'reject', application: row })
                  }}
                >
                  <X className="size-4" />
                </Button>
              ) : null}
              <Button
                variant="outline"
                size="icon-sm"
                aria-label={`View leave for ${employeeName}`}
                onClick={() => setSelected(row)}
              >
                <Eye className="size-4" />
              </Button>
            </div>
          )
        },
      },
    ],
    [actor, isActionPending],
  )

  return (
    <div className="space-y-4">
      <section className="space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span>Leave Management</span>
              <span>/</span>
              <span className="font-medium text-foreground">Leave Applications</span>
            </div>
            <h1 className="text-2xl font-bold text-foreground">
              Leave <span className="text-blue-500 dark:text-blue-300">Applications</span>
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              All leave requests across the organisation — approve, reject or override.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={() => setShowFilters((prev) => !prev)}>
              <Filter className="size-4" />
              Filter
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
          {(
            [
              { key: 'pending' as const, value: statusCounts.pending },
              { key: 'approved' as const, value: statusCounts.approved },
              { key: 'rejected' as const, value: statusCounts.rejected },
              { key: 'cancelled' as const, value: statusCounts.cancelled },
            ] as const
          ).map((card) => {
            const config = summaryCardConfig[card.key]
            const Icon = config.icon
            const label = config.showMonth ? `${config.label} (${currentMonth})` : config.label

            return (
              <div
                key={card.key}
                className="flex items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2.5"
              >
                <div
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-md',
                    config.iconWrapClass,
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                    {label}
                  </p>
                  <p className="text-lg font-bold leading-tight text-foreground">{card.value}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {showFilters && (
        <CommonFilter
          fields={filterFields}
          values={filters}
          onChange={(_key, _value, updatedFilters) => {
            setFilters(updatedFilters)
            setPage(1)
          }}
          onClear={() => {
            setFilters(initialFilters)
            setPage(1)
          }}
          description="Filter leave applications by email, leave type, and status."
        />
      )}

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <h2 className="text-base font-semibold text-foreground">All Applications</h2>
          <div className="flex flex-wrap gap-1.5">
            {statusTabOptions.map((tab) => {
              const isActive = activeStatus === tab.value

              return (
                <button
                  key={tab.value || 'all'}
                  type="button"
                  onClick={() => handleStatusTabChange(tab.value)}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors sm:px-4 sm:text-sm',
                    isActive
                      ? 'border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400'
                      : 'border-border bg-background text-muted-foreground hover:text-foreground',
                  )}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="[&>section]:rounded-none [&>section]:border-0">
          <CommonTable
            columns={columns}
            data={items}
            getRowKey={(row) => row.id}
            sorting={sorting}
            onSortingChange={(nextSorting) => {
              setSorting(nextSorting)
              setPage(1)
            }}
            loading={isLoading}
            loadingMessage="Loading leave applications..."
            emptyIcon={<Search className="size-5" />}
            emptyTitle="No leave applications found"
            emptyDescription="Try a different filter combination."
            minWidthClassName="min-w-[1080px]"
            pagination={{
              currentPage: page,
              pageSize,
              pageSizeOptions: PAGE_SIZE_OPTIONS,
              totalItems,
              totalPages,
              startItem: totalItems === 0 ? 0 : (page - 1) * pageSize + 1,
              endItem: Math.min(page * pageSize, totalItems),
              onPageChange: (nextPage) => setPage(Math.min(Math.max(nextPage, 1), totalPages)),
              onPageSizeChange: (nextSize) => {
                setPageSize(nextSize as (typeof PAGE_SIZE_OPTIONS)[number])
                setPage(1)
              },
            }}
          />
        </div>
      </div>

      <LeaveApplicationDetailDrawer
        application={selected}
        onClose={() => setSelected(null)}
        onApplicationChange={setSelected}
        allowCancelAction={false}
      />

      <ConfirmDialog
        open={pendingAction?.type === 'approve'}
        title="Approve leave application?"
        variant="default"
        message={
          <div className="space-y-3">
            <p>
              Approve leave for{' '}
              <span className="font-medium text-foreground">
                {pendingAction?.application.employee?.fullName ?? 'this employee'}
              </span>
              ?
            </p>
            <div>
              <p className="mb-1 text-sm text-foreground">Reviewer comments (optional)</p>
              <Textarea
                value={reviewerComments}
                onChange={(event) => setReviewerComments(event.target.value)}
                rows={3}
                placeholder="Add approval notes"
              />
            </div>
          </div>
        }
        confirmLabel="Approve"
        cancelLabel="Go back"
        loading={approveMutation.isPending}
        onConfirm={handleConfirmAction}
        onCancel={closePendingAction}
      />

      <ConfirmDialog
        open={pendingAction?.type === 'reject'}
        title="Reject leave application?"
        message={
          <div className="space-y-3">
            <p>
              Reject leave for{' '}
              <span className="font-medium text-foreground">
                {pendingAction?.application.employee?.fullName ?? 'this employee'}
              </span>
              ?
            </p>
            <div>
              <p className="mb-1 text-sm text-foreground">Reviewer comments (optional)</p>
              <Textarea
                value={reviewerComments}
                onChange={(event) => setReviewerComments(event.target.value)}
                rows={3}
                placeholder="Add rejection reason"
              />
            </div>
          </div>
        }
        confirmLabel="Reject"
        cancelLabel="Go back"
        loading={rejectMutation.isPending}
        onConfirm={handleConfirmAction}
        onCancel={closePendingAction}
      />
    </div>
  )
}
