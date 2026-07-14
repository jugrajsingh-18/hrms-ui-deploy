import { Card } from '@/shared/components/ui/card'
import { Box, Laptop, Wrench } from 'lucide-react'

export function AssetsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Assets</h2>
        <p className="text-muted-foreground">
          Track inventory, assignments, and support tickets for company assets.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="flex items-start gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-500">
              <Box className="size-5" />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Total Assets</p>
              <p className="text-3xl font-bold text-foreground">0</p>
              <p className="text-xs text-muted-foreground">Coming soon</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-blue-500">
              <Laptop className="size-5" />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Assigned</p>
              <p className="text-3xl font-bold text-foreground">0</p>
              <p className="text-xs text-muted-foreground">Coming soon</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-500">
              <Wrench className="size-5" />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Open Tickets</p>
              <p className="text-3xl font-bold text-foreground">0</p>
              <p className="text-xs text-muted-foreground">Coming soon</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
