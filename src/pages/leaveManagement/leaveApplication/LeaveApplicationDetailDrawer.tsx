import { useEffect, useMemo, useState } from 'react'
import {
  type LeaveApplicationResponseDto,
  type LeaveApplicationStatus,
  canApproveLeaveApplication,
  canCancelLeaveApplication,
  canRejectLeaveApplication,
  useApproveLeaveApplication,
  useCancelLeaveApplication,
  useRejectLeaveApplication,
  LEAVE_APPLICATION_APPROVE_PERMISSION,
  LEAVE_APPLICATION_READ_ALL_PERMISSION,
} from '@/features/leaveApplication'
import { useAuth } from '@/features/auth'
import { permissionsApi } from '@/features/auth/api/permissions'
import { useQuery } from '@tanstack/react-query'
import { CommonDrawer } from '@/shared/components/common/commonDrawer/CommonDrawer'
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog'
import { Button } from '@/shared/components/ui/button'
import { Textarea } from '@/shared/components/ui/textarea'
import { Check, Circle, FileText, X } from 'lucide-react'

const statusClassMap: Record<LeaveApplicationStatus, string> = {
  pending: 'bg-amber-500/15 text-amber-700 border-amber-500/40 dark:text-amber-300',
  approved: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/40 dark:text-emerald-300',
  rejected: 'bg-rose-500/15 text-rose-700 border-rose-500/40 dark:text-rose-300',
  cancelled: 'bg-slate-500/15 text-slate-700 border-slate-500/40 dark:text-slate-300',
}

const statusLabelMap: Record<LeaveApplicationStatus, string> = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
}

const formatDateWithYear = (date: string | undefined): string => {
  if (!date) {
    return '-'
  }

  const value = new Date(date)
  if (Number.isNaN(value.getTime())) {
    return date
  }

  return value.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const formatDuration = (fromDate: string, toDate: string, numberOfDays: number): string => {
  const from = new Date(fromDate)
  const dayLabel = numberOfDays === 1 ? 'day' : 'days'

  if (Number.isNaN(from.getTime())) {
    return `${fromDate} - ${toDate} (${numberOfDays} ${dayLabel})`
  }

  if (fromDate === toDate) {
    return `${from.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })} (${numberOfDays} ${dayLabel})`
  }

  const to = new Date(toDate)
  return `${from.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })} - ${to.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })} (${numberOfDays} ${dayLabel})`
}

type LeaveApplicationDetailDrawerProps = {
  application: LeaveApplicationResponseDto | null
  onClose: () => void
  onApplicationChange: (application: LeaveApplicationResponseDto) => void
  allowCancelAction?: boolean
}

export function LeaveApplicationDetailDrawer({
  application,
  onClose,
  onApplicationChange,
  allowCancelAction = true,
}: LeaveApplicationDetailDrawerProps) {
  const { user } = useAuth()
  const [showCancelDialog, setShowCancelDialog] = useState(false)
  const [showApproveDialog, setShowApproveDialog] = useState(false)
  const [showRejectDialog, setShowRejectDialog] = useState(false)
  const [cancellationReason, setCancellationReason] = useState('')
  const [reviewerComments, setReviewerComments] = useState('')

  const cancelMutation = useCancelLeaveApplication()
  const approveMutation = useApproveLeaveApplication()
  const rejectMutation = useRejectLeaveApplication()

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
        (permissionsData?.permissionKeys.includes(LEAVE_APPLICATION_READ_ALL_PERMISSION) ??
          false),
      canApprove:
        user?.isSuperAdmin === true ||
        (permissionsData?.permissionKeys.includes(LEAVE_APPLICATION_APPROVE_PERMISSION) ??
          false),
    }),
    [permissionsData?.permissionKeys, user?.id, user?.isSuperAdmin],
  )

  useEffect(() => {
    setShowCancelDialog(false)
    setShowApproveDialog(false)
    setShowRejectDialog(false)
    setCancellationReason('')
    setReviewerComments('')
  }, [application])

  const canCancel =
    allowCancelAction && application ? canCancelLeaveApplication(application, actor) : false
  const canApprove = application ? canApproveLeaveApplication(application, actor) : false
  const canReject = application ? canRejectLeaveApplication(application, actor) : false
  const isActionPending =
    cancelMutation.isPending || approveMutation.isPending || rejectMutation.isPending

  const handleCancel = async () => {
    if (!application) {
      return
    }

    const response = await cancelMutation.mutateAsync({
      id: application.id,
      data: cancellationReason.trim()
        ? { cancellationReason: cancellationReason.trim() }
        : undefined,
    })

    onApplicationChange(response.data)
    setShowCancelDialog(false)
    setCancellationReason('')
  }

  const handleApprove = async () => {
    if (!application) {
      return
    }

    const response = await approveMutation.mutateAsync({
      id: application.id,
      data: reviewerComments.trim() ? { reviewerComments: reviewerComments.trim() } : undefined,
    })
    onApplicationChange(response.data)
    setShowApproveDialog(false)
    setReviewerComments('')
  }

  const handleReject = async () => {
    if (!application) {
      return
    }

    const response = await rejectMutation.mutateAsync({
      id: application.id,
      data: reviewerComments.trim() ? { reviewerComments: reviewerComments.trim() } : undefined,
    })
    onApplicationChange(response.data)
    setShowRejectDialog(false)
    setReviewerComments('')
  }

  return (
    <>
      <CommonDrawer
        open={!!application}
        onClose={onClose}
        title="Leave Application"
        icon={<FileText className="size-4" />}
        subtitle={
          application
            ? `${application.employee?.employeeCode ?? application.id} · ${application.employee?.fullName ?? 'Employee'}`
            : 'Detailed leave request information'
        }
        widthClassName="w-full sm:max-w-2xl"
        footer={
          application ? (
            <div className="flex w-full flex-wrap items-center justify-end gap-2">
              <Button variant="outline" onClick={onClose} disabled={isActionPending}>
                Close
              </Button>
              {canCancel ? (
                <Button
                  variant="outline"
                  className="border-rose-500/40 text-rose-300 hover:bg-rose-500/10"
                  onClick={() => setShowCancelDialog(true)}
                  disabled={isActionPending}
                >
                  <X className="size-4" />
                  Cancel leave
                </Button>
              ) : null}
              {canReject ? (
                <Button
                  variant="outline"
                  className="border-rose-500/40 text-rose-300 hover:bg-rose-500/10"
                  onClick={() => {
                    setReviewerComments('')
                    setShowRejectDialog(true)
                  }}
                  disabled={isActionPending}
                >
                  <X className="size-4" />
                  Reject
                </Button>
              ) : null}
              {canApprove ? (
                <Button
                  onClick={() => {
                    setReviewerComments('')
                    setShowApproveDialog(true)
                  }}
                  disabled={isActionPending}
                >
                  <Check className="size-4" />
                  Approve
                </Button>
              ) : null}
            </div>
          ) : null
        }
      >
        {application ? (
          <div className="space-y-5 p-1 text-sm">
            <div className="rounded-xl border border-border bg-card/70 p-4">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-base font-semibold text-foreground">
                    {application.employee?.fullName ?? '-'}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {application.employee?.employeeCode ?? application.employee?.workEmail ?? '-'}
                  </p>
                </div>
                <span
                  className={`inline-flex rounded-full border px-2 py-0.5 text-xs capitalize ${statusClassMap[application.status]}`}
                >
                  {statusLabelMap[application.status]}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Leave Type</p>
                  <p className="mt-1 font-medium text-foreground">{application.leaveType?.name ?? '-'}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Duration</p>
                  <p className="mt-1 font-medium text-foreground">
                    {formatDuration(application.fromDate, application.toDate, application.numberOfDays)}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Applied On</p>
                  <p className="mt-1 font-medium text-foreground">{formatDateWithYear(application.createdAt)}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Reporting Manager</p>
                  <p className="mt-1 font-medium text-foreground">
                    {application.reviewer?.fullName ?? 'Not assigned'}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Reason</p>
                  <p className="mt-1 text-foreground">{application.reason || '-'}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Policy</p>
                  <p className="mt-1 font-medium text-foreground">{application.leavePolicy?.name ?? '-'}</p>
                </div>
                {application.cancellationReason ? (
                  <div className="sm:col-span-2">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">Cancellation Reason</p>
                    <p className="mt-1 text-foreground">{application.cancellationReason}</p>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card/70 p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Approval Timeline
              </p>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-6 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
                    <Check className="size-3.5" />
                  </span>
                  <div>
                    <p className="font-medium text-foreground">Application Submitted</p>
                    <p className="text-xs text-muted-foreground">{formatDateWithYear(application.createdAt)}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex size-6 items-center justify-center rounded-full ${
                      application.status === 'pending'
                        ? 'bg-blue-500/20 text-blue-300'
                        : application.status === 'approved'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : application.status === 'cancelled'
                            ? 'bg-slate-500/20 text-slate-300'
                            : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {application.status === 'pending' ? (
                      <Circle className="size-3.5" />
                    ) : (
                      <Check className="size-3.5" />
                    )}
                  </span>
                  <div>
                    <p className="font-medium text-foreground">
                      {application.status === 'pending'
                        ? 'Awaiting Manager Decision'
                        : application.status === 'cancelled'
                          ? 'Application Cancelled'
                          : `Request ${statusLabelMap[application.status]}`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {application.status === 'cancelled'
                        ? formatDateWithYear(application.updatedAt ?? application.createdAt)
                        : application.reviewedAt
                          ? `${formatDateWithYear(application.reviewedAt)}${application.reviewer?.fullName ? ` · by ${application.reviewer.fullName}` : ''}`
                          : application.reviewer?.fullName
                            ? `Pending with ${application.reviewer.fullName}`
                            : 'Pending review'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Review Notes</p>
              {application.reviewerComments ? (
                <p className="mt-2 text-sm text-foreground">{application.reviewerComments}</p>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">No reviewer comments added yet.</p>
              )}
            </div>
          </div>
        ) : null}
      </CommonDrawer>

      <ConfirmDialog
        open={showApproveDialog}
        title="Approve leave application?"
        variant="default"
        message={
          <div className="space-y-3">
            <p>This will approve the leave application and deduct leave balance.</p>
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
        onConfirm={handleApprove}
        onCancel={() => {
          if (!approveMutation.isPending) {
            setShowApproveDialog(false)
            setReviewerComments('')
          }
        }}
      />

      <ConfirmDialog
        open={showRejectDialog}
        title="Reject leave application?"
        message={
          <div className="space-y-3">
            <p>This will reject the leave application.</p>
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
        onConfirm={handleReject}
        onCancel={() => {
          if (!rejectMutation.isPending) {
            setShowRejectDialog(false)
            setReviewerComments('')
          }
        }}
      />

      <ConfirmDialog
        open={showCancelDialog}
        title="Cancel leave application?"
        message={
          <div className="space-y-3">
            <p>This action will mark the leave application as cancelled.</p>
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
        cancelLabel="Keep application"
        loading={cancelMutation.isPending}
        onConfirm={handleCancel}
        onCancel={() => {
          if (!cancelMutation.isPending) {
            setShowCancelDialog(false)
            setCancellationReason('')
          }
        }}
      />
    </>
  )
}
