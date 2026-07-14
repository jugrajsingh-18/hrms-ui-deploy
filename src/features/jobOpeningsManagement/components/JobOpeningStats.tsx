import { Archive, Briefcase, CheckCircle2, Globe } from 'lucide-react'

export type JobOpeningStatsData = {
  total: number
  open: number
  closed: number
  hiringBoards: number
}

export type JobOpeningStatsProps = {
  stats?: JobOpeningStatsData
  isLoading?: boolean
}

export function JobOpeningStats({ stats, isLoading }: JobOpeningStatsProps) {

const displayStats = stats ?? { total: 0, open: 0, closed: 0, hiringBoards: 0}
  return (
    <div className="grid grid-cols-1 gap-4  sm:grid-cols-2  lg:grid-cols-4">
        
        {/* Total Jobs */}
       <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-sm transition-all hover:shadow-md">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Total jobs
            </p>
            <div className="mt-2">
              {isLoading ? (
                <div className="h-9 w-16 animate-pulse rounded-md bg-muted" />
              ) : (
                <p className="text-3xl font-bold tracking-tight text-foreground">
                  {displayStats.total}
                </p>
              )}
            </div>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
            <Briefcase className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-4 inline-flex w-fit items-center rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
          All recorded entries
        </div>
      </div>

        {/* Open */}
        {/* 2. Open Card */}
      <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-sm transition-all hover:shadow-md">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Open
            </p>
            <div className="mt-2">
              {isLoading ? (
                <div className="h-9 w-16 animate-pulse rounded-md bg-muted" />
              ) : (
                <p className="text-3xl font-bold tracking-tight text-foreground">
                  {displayStats.open}
                </p>
              )}
            </div>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500 dark:text-emerald-400">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-4 inline-flex w-fit items-center rounded-md bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          Actively hiring
        </div>
      </div>

        {/* Closed */}
       <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-sm transition-all hover:shadow-md">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Closed
            </p>
            <div className="mt-2">
              {isLoading ? (
                <div className="h-9 w-16 animate-pulse rounded-md bg-muted" />
              ) : (
                <p className="text-3xl font-bold tracking-tight text-foreground">
                  {displayStats.closed}
                </p>
              )}
            </div>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500 dark:text-rose-400">
            <Archive className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-4 inline-flex w-fit items-center rounded-md bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-600 dark:text-rose-400">
          Not accepting candidates
        </div>
      </div>

        {/* Hiring Boards */}
         <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-sm transition-all hover:shadow-md">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Hiring boards
            </p>
            <div className="mt-2">
              {isLoading ? (
                <div className="h-9 w-16 animate-pulse rounded-md bg-muted" />
              ) : (
                <p className="text-3xl font-bold tracking-tight text-foreground">
                  {displayStats.hiringBoards}
                </p>
              )}
            </div>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500 dark:text-orange-400">
            <Globe className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-4 inline-flex w-fit items-center rounded-md bg-orange-500/10 px-2.5 py-1 text-xs font-medium text-orange-600 dark:text-orange-400">
          External platforms
        </div>
      </div>

      </div>
  )
}