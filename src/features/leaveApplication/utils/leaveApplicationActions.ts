import type { LeaveApplicationResponseDto } from '../api/leaveApplications'

export const LEAVE_APPLICATION_READ_ALL_PERMISSION =
  'leave_management.leave_application.read_all'
export const LEAVE_APPLICATION_APPROVE_PERMISSION =
  'leave_management.leave_application.approve'

export type LeaveApplicationActorContext = {
  id: string
  isSuperAdmin: boolean
  canReadAll: boolean
  canApprove: boolean
}

export function canUpdateLeaveApplication(
  application: LeaveApplicationResponseDto,
  actor: LeaveApplicationActorContext,
): boolean {
  return application.userId === actor.id && application.status === 'pending'
}

export function canCancelLeaveApplication(
  application: LeaveApplicationResponseDto,
  actor: LeaveApplicationActorContext,
): boolean {
  if (application.status === 'rejected' || application.status === 'cancelled') {
    return false
  }

  const isOwner = application.userId === actor.id
  const isProductAdmin = actor.isSuperAdmin || actor.canReadAll

  if (!isOwner && !isProductAdmin) {
    return false
  }

  if (application.status === 'pending') {
    return true
  }

  return false
}

export function canApproveLeaveApplication(
  application: LeaveApplicationResponseDto,
  actor: LeaveApplicationActorContext,
): boolean {
  if (application.status !== 'pending') {
    return false
  }

  // Applicants cannot review their own leave request.
  if (application.userId === actor.id) {
    return false
  }

  if (actor.isSuperAdmin || actor.canApprove) {
    return true
  }

  return application.reviewedBy === actor.id
}

export function canRejectLeaveApplication(
  application: LeaveApplicationResponseDto,
  actor: LeaveApplicationActorContext,
): boolean {
  return canApproveLeaveApplication(application, actor)
}
