import { createElement, Fragment, type ReactNode } from 'react'

export type AuditLogAction = 'CREATE' | 'UPDATE' | 'DELETE' | string

export type AuditLogResponseDto = {
  id: string
  actorUserId?: string
  actorUserName?: string
  actorRoleSnapshot?: string
  module: string
  entityType: string
  entityId: string
  action: AuditLogAction
  diff?: Record<string, unknown>
  oldValue?: string
  newValue?: string
  createdAt: string
}

type NamedReference = {
  id?: string
  name?: string
  userName?: string
  userId?: string
}

function formatValue(value: unknown): string {
  if (value === undefined || value === null || value === '') return 'N/A'
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  if (Array.isArray(value)) {
    if (value.length === 0) return 'N/A'
    return value
      .map((item) => {
        if (typeof item === 'string') return item
        if (item && typeof item === 'object') {
          const record = item as NamedReference & { user?: NamedReference }
          return (
            record.name ||
            record.userName ||
            record.user?.name ||
            record.id ||
            record.userId ||
            'Unknown'
          )
        }
        return String(item)
      })
      .join(', ')
  }
  if (typeof value === 'object') {
    const record = value as NamedReference & { user?: NamedReference; boardName?: string; name?: string }
    return (
      record.name ||
      record.boardName ||
      record.userName ||
      record.user?.name ||
      record.id ||
      record.userId ||
      JSON.stringify(value)
    )
  }
  return String(value)
}

function getDiffChange(diff: Record<string, unknown> | undefined, key: string) {
  const change = diff?.[key]
  if (!change || typeof change !== 'object') return undefined
  const record = change as { before?: unknown; after?: unknown }
  return record
}

function formatChangedFromTo(before: unknown, after: unknown): ReactNode {
  return createElement(
    Fragment,
    null,
    'changed from ',
    createElement(
      'span',
      { className: 'font-semibold text-foreground' },
      formatValue(before),
    ),
    ' to ',
    createElement(
      'span',
      { className: 'font-semibold text-foreground' },
      formatValue(after),
    ),
  )
}

export function getCandidateHistoryTitle(entry: AuditLogResponseDto): string {
  switch (entry.entityType) {
    case 'candidate_secure_access':
      return 'Candidate Access Updated'
    case 'candidate_assignment':
      if (getDiffChange(entry.diff, 'boardId')) {
        return 'Board Updated'
      }
      return 'Assignees Updated'
    case 'candidate':
      if (getDiffChange(entry.diff, 'boards')) {
        return 'Board Updated'
      }
      if (getDiffChange(entry.diff, 'assignees')) {
        return 'Assignees Updated'
      }
      if (getDiffChange(entry.diff, 'subStatus')) {
        return 'Sub Status Updated'
      }
      if (getDiffChange(entry.diff, 'status')) {
        return 'Status Updated'
      }
      return 'Candidate Updated'
    case 'candidate_comment':
      return entry.action === 'DELETE' ? 'Comment Deleted' : 'Comment Added'
    case 'candidate_history':
      return entry.action
    default:
      return 'Activity Updated'
  }
}

export function getCandidateHistoryDescription(entry: AuditLogResponseDto): ReactNode {
  const diff = entry.diff

  switch (entry.entityType) {
    case 'candidate_secure_access': {
      const grantedAccess = getDiffChange(diff, 'grantedAccess')
      const candidateAccess = getDiffChange(diff, 'candidateAccess')
      const directAccess = grantedAccess ?? candidateAccess
      if (directAccess) {
        return formatChangedFromTo(directAccess.before, directAccess.after)
      }
      break
    }
    case 'candidate_assignment': {
      const boardChange = getDiffChange(diff, 'boardId')
      if (boardChange) {
        return formatChangedFromTo(boardChange.before, boardChange.after)
      }
      const assigneeChange = getDiffChange(diff, 'assignees')
      if (assigneeChange) {
        return formatChangedFromTo(assigneeChange.before, assigneeChange.after)
      }
      break
    }
    case 'candidate': {
      const boardsChange = getDiffChange(diff, 'boards')
      if (boardsChange) {
        return formatChangedFromTo(boardsChange.before, boardsChange.after)
      }
      const assigneeChange = getDiffChange(diff, 'assignees')
      if (assigneeChange) {
        return formatChangedFromTo(assigneeChange.before, assigneeChange.after)
      }
      const subStatusChange = getDiffChange(diff, 'subStatus')
      if (subStatusChange) {
        return formatChangedFromTo(subStatusChange.before, subStatusChange.after)
      }
      const statusChange = getDiffChange(diff, 'status')
      if (statusChange) {
        return formatChangedFromTo(statusChange.before, statusChange.after)
      }
      break
    }
    case 'candidate_history':
      return formatChangedFromTo(entry.oldValue, entry.newValue)
    default:
      break
  }

  if (!diff || Object.keys(diff).length === 0) {
    return entry.action === 'CREATE' ? 'Record created' : 'Record updated'
  }

  const firstKey = Object.keys(diff)[0]
  const firstChange = getDiffChange(diff, firstKey)
  if (firstChange) {
    return formatChangedFromTo(firstChange.before, firstChange.after)
  }

  return 'Activity recorded'
}
