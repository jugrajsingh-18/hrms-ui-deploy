import { TreePalm } from 'lucide-react'
import { Card, CardContent } from '@/shared/components/ui/card'
import { cn } from '@/shared/utils'
import type { MergedLeaveBalanceCard } from '../utils/mergeLeaveBalances'

type LeaveBalanceCardProps = {
  card: MergedLeaveBalanceCard
  onClick?: () => void
}

export function LeaveBalanceCard({ card, onClick }: LeaveBalanceCardProps) {
  const remainingPercent =
    card.totalDays > 0
      ? Math.min(100, Math.max(0, (card.remainingDays / card.totalDays) * 100))
      : card.remainingDays > 0
        ? 100
        : 0

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'w-[188px] shrink-0 text-left',
        onClick &&
          'cursor-pointer rounded-xl transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
      )}
    >
      <Card className="border-border/70 bg-card/80">
        <CardContent className="flex flex-col gap-3 p-4">
          <div className="flex items-start justify-between gap-2.5">
            <p className="line-clamp-2 min-h-9 text-xs font-medium leading-snug text-muted-foreground">
              {card.name}
            </p>
            <div
              className="flex size-9 shrink-0 items-center justify-center rounded-lg"
              style={{ backgroundColor: `${card.colorHex}22`, color: card.colorHex }}
            >
              <TreePalm className="size-4" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
            <span className="text-muted-foreground">Available</span>
            <span className="text-right text-sm font-semibold text-emerald-500">
              {card.remainingDays}
            </span>
            <span className="text-muted-foreground">Booked</span>
            <span className="text-right text-sm font-semibold text-foreground">{card.usedDays}</span>
          </div>

          <div className="space-y-1.5">
            <div className="h-2 overflow-hidden rounded-full bg-muted/80">
              <div
                className={cn('h-full rounded-full transition-all duration-300')}
                style={{
                  width: `${remainingPercent}%`,
                  backgroundColor: card.colorHex,
                }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              {card.remainingDays}/{card.totalDays} days left
            </p>
          </div>
        </CardContent>
      </Card>
    </button>
  )
}
