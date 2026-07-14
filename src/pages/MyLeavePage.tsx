import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { useAuth } from '@/features/auth'
import { useUserLeaveBalances } from '@/features/leaveBalance'
import { useApplicableLeaveTypes } from '@/features/leaveType'
import {
  ApplyLeaveDialog,
  LeaveBalanceCard,
  LeaveHistorySection,
  mergeApplicableTypesWithBalances,
  UpcomingHolidaysCard,
} from '@/features/myLeave'
import { Button } from '@/shared/components/ui/button'

const currentYear = new Date().getFullYear()

export function MyLeavePage() {
  const { user } = useAuth()
  const [applyDialogOpen, setApplyDialogOpen] = useState(false)
  const [selectedLeaveTypeId, setSelectedLeaveTypeId] = useState<string>('')

  const { data: applicableTypes = [], isLoading: applicableLoading } = useApplicableLeaveTypes(
    user?.id,
  )
  const { data: balances = [], isLoading: balancesLoading } = useUserLeaveBalances(
    user?.id,
    currentYear,
  )

  const balanceCards = useMemo(
    () => mergeApplicableTypesWithBalances(applicableTypes, balances),
    [applicableTypes, balances],
  )

  const isLoading = applicableLoading || balancesLoading
  const openApplyDrawer = (leaveTypeId?: string) => {
    setSelectedLeaveTypeId(leaveTypeId ?? '')
    setApplyDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Leave Summary</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your balances, history and upcoming holidays.
          </p>
        </div>
        <Button onClick={() => openApplyDrawer()} disabled={applicableTypes.length === 0}>
          <Plus className="size-4" />
          Apply Leave
        </Button>
      </div>

      {isLoading ? (
        <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-1">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-[148px] w-[188px] shrink-0 animate-pulse rounded-xl border border-border/70 bg-muted/30"
            />
          ))}
        </div>
      ) : balanceCards.length > 0 ? (
        <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-1">
          {balanceCards.map((card) => (
            <LeaveBalanceCard
              key={card.leaveTypeId}
              card={card}
              onClick={() => openApplyDrawer(card.leaveTypeId)}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border/70 bg-card/40 px-6 py-10 text-center">
          <p className="text-sm text-muted-foreground">
            No eligible leave types found for your profile.
          </p>
        </div>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(300px,400px)]">
        {user?.id ? <LeaveHistorySection userId={user.id} /> : null}
        <UpcomingHolidaysCard />
      </div>

      <ApplyLeaveDialog
        open={applyDialogOpen}
        onOpenChange={setApplyDialogOpen}
        applicableTypes={applicableTypes}
        preselectedLeaveTypeId={selectedLeaveTypeId}
      />
    </div>
  )
}
