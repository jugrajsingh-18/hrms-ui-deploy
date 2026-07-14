import { Clock, History } from 'lucide-react'

export function CarryForwardHistoryTab() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 px-6 py-16 text-center">
      <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-violet-500/15 text-violet-500">
        <History className="size-6" />
      </span>
      <h3 className="text-lg font-semibold text-foreground">Carry-forward history</h3>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Carry-forward processing history will appear here once the carry-forward module is
        available.
      </p>
      <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
        <Clock className="size-3.5" />
        Coming soon
      </div>
    </div>
  )
}
