import { Clock } from 'lucide-react'

import { cn } from '@/shared/utils'
import type { CommonAuditHistoryProps } from './commonAuditHistory.types'

export function CommonAuditHistory({
  createdBy,
  createdAt,
  updatedBy,
  updatedAt,
  className,
}: CommonAuditHistoryProps) {
  return (
    <div
      className={cn(
        'w-52 rounded-lg border border-border bg-popover p-3 shadow-md ring-1 ring-foreground/10',
        className,
      )}
    >
      <div className="space-y-3">
        <div>
          <p className="text-xs font-bold text-amber-600 dark:text-amber-400">Created</p>
          <div className="mt-1.5 space-y-1">
            <span className="inline-flex rounded bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200">
              {createdBy}
            </span>
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="size-3 shrink-0" aria-hidden="true" />
              {createdAt}
            </p>
          </div>
        </div>

        <div>
          <p className="text-xs font-bold text-foreground">Updated</p>
          <div className="mt-1.5 space-y-1">
            <span className="inline-flex rounded bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200">
              {updatedBy}
            </span>
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="size-3 shrink-0" aria-hidden="true" />
              {updatedAt}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
