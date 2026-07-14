import { Loader2 } from 'lucide-react'
import { CommonDrawerLoadingStateProps } from './commonDrawer.types'

export function CommonDrawerLoadingState({ loadingLabel }: CommonDrawerLoadingStateProps) {
  return (
    <div className="space-y-5" role="status" aria-live="polite" aria-busy="true">
      <div className="flex items-center gap-3 rounded-xl bg-background p-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
        </span>
        <div className="min-w-0 flex-1 space-y-2">
          <p className="text-sm font-bold text-foreground">{loadingLabel}</p>
          <span className="block h-3 w-32 rounded bg-muted" />
        </div>
      </div>

      <div className="space-y-3">
        <div className="space-y-2 rounded-xl border border-border bg-card p-4">
          <span className="block h-4 w-2/3 rounded bg-muted" />
          <span className="block h-3 w-full rounded bg-muted" />
          <span className="block h-3 w-5/6 rounded bg-muted" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="space-y-2 rounded-lg border border-border bg-card p-3">
            <span className="block h-3 w-20 rounded bg-muted" />
            <span className="block h-4 w-14 rounded bg-muted" />
          </div>
        ))}
      </div>

      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="flex items-center gap-3 rounded-lg border border-border p-3">
            <span className="block size-8 rounded-lg bg-muted" />
            <div className="min-w-0 flex-1 space-y-2">
              <span className="block h-3 w-3/4 rounded bg-muted" />
              <span className="block h-3 w-1/2 rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
