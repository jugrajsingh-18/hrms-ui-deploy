import { Card } from '@/shared/components/ui/card'
import { BriefcaseBusiness, FileSearch, UserPlus } from 'lucide-react'

export function RecruitmentPage() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Recruitment</h2>
        <p className="text-muted-foreground">
          Manage candidates, job openings, offers, and onboarding workflows.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="flex items-start gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-orange-400/15 text-orange-500">
              <BriefcaseBusiness className="size-5" />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Open Positions</p>
              <p className="text-3xl font-bold text-foreground">0</p>
              <p className="text-xs text-muted-foreground">Coming soon</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-blue-500">
              <UserPlus className="size-5" />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Active Candidates</p>
              <p className="text-3xl font-bold text-foreground">0</p>
              <p className="text-xs text-muted-foreground">Coming soon</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-violet-500">
              <FileSearch className="size-5" />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">In Review</p>
              <p className="text-3xl font-bold text-foreground">0</p>
              <p className="text-xs text-muted-foreground">Coming soon</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
