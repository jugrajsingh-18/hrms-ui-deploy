import { useMemo, useState } from 'react'
import {
  type LeaveApplicationResponseDto,
  type LeaveApplicationStatus,
  canCancelLeaveApplication,
  canUpdateLeaveApplication,
  useCancelLeaveApplication,
  useLeaveApplications,
} from '@/features/leaveApplication'
import { useAuth } from '@/features/auth'
import { CommonTable } from '@/shared/components/common/commonTable/CommonTable'
import type { CommonTableColumn } from '@/shared/components/common/commonTable/commonTable.types'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog'
import { Textarea } from '@/shared/components/ui/textarea'
import { cn } from '@/shared/utils'
import { Pencil, X } from 'lucide-react'
import { ApplyLeaveDialog } from './ApplyLeaveDialog'

const PAGE_SIZE_OPTIONS = [5, 10, 20] as const

const statusTabOptions: Array<{ value: '' | LeaveApplicationStatus; label: string }> = [
  { value: '', label: 'All' },
  { value: 'approved', label: 'Approved' },
  { value: 'pending', label: 'Pending' },
]

const statusClassMap: Record<LeaveApplicationStatus, string> = {
  pending: 'bg-amber-500/15 text-amber-700 border-amber-500/40 dark:text-amber-300',
  approved: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/40 dark:text-emerald-300',
  rejected: 'bg-rose-500/15 text-rose-700 border-rose-500/40 dark:text-rose-300',
  cancelled: 'bg-slate-500/15 text-slate-700 border-slate-500/40 dark:text-slate-300',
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

  return (
    <span
      className="inline-flex max-w-full items-center rounded-full px-2.5 py-1 text-xs font-semibold text-white"
      style={{ backgroundColor: color }}
      title={name}
    >
      <span className="truncate">{name}</span>
    </span>
  )
}

type LeaveHistorySectionProps = {
  userId: string
}

export function LeaveHistorySection({ userId }: LeaveHistorySectionProps) {
  const { user } = useAuth()
  const [statusFilter, setStatusFilter] = useState<'' | LeaveApplicationStatus>('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZE_OPTIONS)[number]>(5)
  const [editingApplication, setEditingApplication] = useState<LeaveApplicationResponseDto | null>(null)
  const [pendingCancel, setPendingCancel] = useState<LeaveApplicationResponseDto | null>(null)
  const [cancellationReason, setCancellationReason] = useState('')

  const cancelMutation = useCancelLeaveApplication()

  const actor = useMemo(
    () => ({
      id: user?.id ?? '',
      isSuperAdmin: user?.isSuperAdmin === true,
      canReadAll: false,
      canApprove: false,
    }),
    [user?.id, user?.isSuperAdmin],
  )

  const { data, isLoading } = useLeaveApplications({
    employeeId: userId,
    page,
    limit: pageSize,
    status: statusFilter || undefined,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  })

  const totalItems = data?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))

  const columns = useMemo<CommonTableColumn<LeaveApplicationResponseDto>[]>(
    () => [
      {
        id: 'type',
        header: 'TYPE',
        render: (row) => (
          <LeaveTypeBadge
            name={row.leaveType?.name ?? 'Leave'}
            colorHex={row.leaveType?.colorHex}
          />
        ),
      },
      {
        id: 'duration',
        header: 'DURATION',
        render: (row) => (
          <span className="text-sm text-foreground">
            {formatDateRange(row.fromDate, row.toDate)}
          </span>
        ),
      },
      {
        id: 'days',
        header: 'DAYS',
        render: (row) => <span className="text-sm text-foreground">{row.numberOfDays}</span>,
      },
      {
        id: 'reason',
        header: 'REASON',
        render: (row) => (
          <span className="line-clamp-1 text-sm text-muted-foreground">{row.reason}</span>
        ),
      },
      {
        id: 'status',
        header: 'STATUS',
        render: (row) => (
          <span
            className={cn(
              'inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize',
              statusClassMap[row.status],
            )}
          >
            {row.status}
          </span>
        ),
      },
      {
        id: 'actions',
        header: 'ACTIONS',
        render: (row) => {
          const canEdit = canUpdateLeaveApplication(row, actor)
          const canCancel = canCancelLeaveApplication(row, actor)
          const isMutating = cancelMutation.isPending

          if (!canEdit && !canCancel) {
            return <span className="text-xs text-muted-foreground">-</span>
          }

          return (
            <div className="flex items-center gap-1.5">
              {canEdit ? (
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label="Edit leave application"
                  disabled={isMutating}
                  onClick={() => {
                    setEditingApplication(row)
                  }}
                >
                  <Pencil className="size-4" />
                </Button>
              ) : null}
              {canCancel ? (
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  className="border-rose-500/40 text-rose-300 hover:bg-rose-500/10"
                  aria-label="Cancel leave application"
                  disabled={isMutating}
                  onClick={() => {
                    setPendingCancel(row)
                    setCancellationReason('')
                  }}
                >
                  <X className="size-4" />
                </Button>
              ) : null}
            </div>
          )
        },
      },
    ],
    [actor, cancelMutation.isPending],
  )

  const handleConfirmCancel = async () => {
    if (!pendingCancel) return

    await cancelMutation.mutateAsync({
      id: pendingCancel.id,
      data: cancellationReason.trim() ? { cancellationReason: cancellationReason.trim() } : undefined,
    })

    setPendingCancel(null)
    setCancellationReason('')
  }

  return (
    <>
      <Card className="self-start border-border/70 bg-card/80">
        <CardHeader className="border-b border-border/60 pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <CardTitle className="text-base font-semibold">
              Leave History
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                {totalItems} requests
              </span>
            </CardTitle>
            <div className="w-full overflow-x-auto sm:w-auto">
              <div className="flex w-max items-center gap-1 rounded-lg border border-border/70 bg-background p-1">
              {statusTabOptions.map((option) => (
                <button
                  key={option.value || 'all'}
                  type="button"
                  onClick={() => {
                    setStatusFilter(option.value)
                    setPage(1)
                  }}
                  className={cn(
                    'whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                    statusFilter === option.value
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {option.label}
                </button>
              ))}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <CommonTable
            columns={columns}
            data={data?.data ?? []}
            loading={isLoading}
            getRowKey={(row) => row.id}
            emptyTitle="No leave requests yet."
            minWidthClassName="min-w-[920px]"
            minBodyHeightClassName="min-h-0"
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
        </CardContent>
      </Card>

      <ApplyLeaveDialog
        open={!!editingApplication}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setEditingApplication(null)
          }
        }}
        mode="edit"
        application={editingApplication}
      />

      <ConfirmDialog
        open={!!pendingCancel}
        title="Cancel leave application?"
        message={
          <div className="space-y-3">
            <p>This action will mark your leave request as cancelled.</p>
            <div>
              <p className="mb-1 text-sm text-foreground">Cancellation reason (optional)</p>
              <Textarea
                value={cancellationReason}
                onChange={(event) => setCancellationReason(event.target.value)}
                rows={3}
                placeholder="Add a reason for cancellation"
              />
            </div>
          </div>
        }
        confirmLabel="Cancel leave"
        cancelLabel="Keep request"
        loading={cancelMutation.isPending}
        onConfirm={handleConfirmCancel}
        onCancel={() => {
          if (cancelMutation.isPending) return
          setPendingCancel(null)
          setCancellationReason('')
        }}
      />
    </>
  )
}
