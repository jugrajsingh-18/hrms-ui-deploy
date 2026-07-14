import { FormEvent, useEffect, useMemo, useState } from 'react'
import {
  Check,
  Eye,
  ChartNoAxesColumn,
  History,
  Info,
  Loader2,
  Maximize2,
  MoreHorizontal,
  Minimize2,
  Pencil,
  Plus,
  Search,
  SearchX,
  ShieldCheck,
  ShieldOff,
  SquareKanban,
  Trash2,
  UserCog,
  Users,
  X,
} from 'lucide-react'

import { Button } from '@/shared/components/ui/button'
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/shared/components/ui/native-select'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/popover'
import { Switch } from '@/shared/components/ui/switch'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { CommonAuditHistory } from '@/shared/components/common/commonAuditHistory/CommonAuditHistory'
import { CommonTable } from '@/shared/components/common/commonTable/CommonTable'
import type {
  CommonTableColumn,
  CommonTableSorting,
} from '@/shared/components/common/commonTable/commonTable.types'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { cn } from '@/shared/utils'
import type {
  BoardQuery,
  BoardResponseDto,
  UserListItemDto,
} from '@/features/recruitmentBoards/api/recruitmentBoards'
import {
  useBoardAssignees,
  useRecruitmentBoards,
  useRecruitmentUsers,
} from '@/features/recruitmentBoards/hooks/useRecruitmentBoardQueries'
import {
  useAssignBoardAssignees,
  useCreateRecruitmentBoard,
  useDeleteRecruitmentBoard,
  useRemoveBoardAssignee,
  useUpdateBoardAssignee,
  useUpdateRecruitmentBoard,
} from '@/features/recruitmentBoards/hooks/useRecruitmentBoardMutations'

type BoardStatus = 'Enabled' | 'Disabled'
type BoardFilterStatus = 'all' | BoardStatus
type BoardFilters = {
  search: string
  status: BoardFilterStatus
}

type Recruiter = {
  id: string
  name: string
  email: string
  role: string
  secureAccess: boolean
}

type RecruitmentBoard = {
  id: string
  name: string
  jobCode: string
  status: BoardStatus
  assignedRecruiters: Recruiter[]
  recruiterCount: number
  secureRecruiterCount: number
  candidateCount: number
  createdDate: string
  createdByName: string
  updatedDate: string
  updatedByName: string
}

type PipelineCandidate = {
  id: string
  name: string
  note: string
}

type PipelineStage = {
  id: string
  title: string
  candidates: PipelineCandidate[]
}

const pageSizeOptions = [10, 20, 50, 100] as const
const defaultFilters: BoardFilters = {
  search: '',
  status: 'all',
}

const dummyPipelineStages: PipelineStage[] = [
  {
    id: 'todo',
    title: 'Todo',
    candidates: [
      {
        id: 'candidate-rhea-patel',
        name: 'Rhea Patel',
        note: 'Resume Screen',
      },
      {
        id: 'candidate-aman-shah',
        name: 'Aman Shah',
        note: 'Profile Review',
      },
    ],
  },
  {
    id: 'in-progress',
    title: 'In Progress',
    candidates: [
      {
        id: 'candidate-mitu-sharma',
        name: 'Mitu Sharma',
        note: 'Technical Interview',
      },
    ],
  },
  {
    id: 'close',
    title: 'Close',
    candidates: [],
  },
]

const getInitials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

const formatBoardDate = (value?: string | null) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toISOString().slice(0, 10)
}

const boardSortByMap: Partial<Record<string, BoardQuery['sortBy']>> = {
  name: 'name',
  status: 'isEnabled',
  candidateCount: 'assignedCandidateCount',
  updatedDate: 'updatedAt',
}

const toRecruiterFromUser = (user: UserListItemDto): Recruiter => ({
  id: user.id,
  name: user.fullName || `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.workEmail,
  email: user.workEmail,
  role: 'Recruiter',
  secureAccess: false,
})

const toRecruitmentBoard = (board: BoardResponseDto): RecruitmentBoard => ({
  id: board.id,
  name: board.name,
  jobCode: board.id,
  status: board.isEnabled ? 'Enabled' : 'Disabled',
  assignedRecruiters: [],
  recruiterCount: board.boardtotalassigneecount ?? board.assignees?.length ?? 0,
  secureRecruiterCount:
    board.boardsecureassigneetotalcount ??
    board.assignees?.filter((assignee) => assignee.hasSecureAccess).length ??
    0,
  candidateCount: board.assignedCandidateCount ?? 0,
  createdDate: formatBoardDate(board.createdAt),
  createdByName: board.createdByName ?? '',
  updatedDate: formatBoardDate(board.updatedAt),
  updatedByName: board.updatedByName ?? '',
})

function StatusBadge({ status }: { status: BoardStatus }) {
  return (
    <span
      className={cn(
        'inline-flex rounded-xl px-3 py-1.5 text-sm font-bold leading-none',
        status === 'Enabled'
          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
          : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300',
      )}
    >
      {status}
    </span>
  )
}

function BoardRecruiterSummary({
  board,
}: {
  board: RecruitmentBoard
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1.5 font-semibold text-foreground">
        <Users className="size-3.5 text-foreground" />
        {board.recruiterCount}
      </div>
      <p className="text-sm leading-4 text-foreground">{board.secureRecruiterCount} secure</p>
    </div>
  )
}

function RecruitmentBoardActionMenu({
  board,
  canManageAssignees,
  onView,
  onEdit,
  onManageAssignees,
  onOpenPipeline,
  onDelete,
}: {
  board: RecruitmentBoard
  canManageAssignees: boolean
  onView: () => void
  onEdit: () => void
  onManageAssignees: () => void
  onOpenPipeline: () => void
  onDelete: () => void
}) {
  const [open, setOpen] = useState(false)
  const closeAndRun = (action: () => void) => {
    setOpen(false)
    action()
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label={`Open actions for ${board.name}`}
            className={cn(
              'size-8 rounded-lg border-slate-200 bg-card text-slate-600 shadow-none hover:bg-slate-50 hover:text-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800',
              open && 'border-ring ring-2 ring-ring/20',
            )}
          />
        }
      >
        <MoreHorizontal className="size-4" />
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="w-56 gap-0 overflow-visible p-1">
        <button
          type="button"
          onClick={() => closeAndRun(onEdit)}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-foreground hover:bg-muted"
        >
          <Pencil className="size-4" />
          Edit board
        </button>
        <button
          type="button"
          onClick={() => closeAndRun(onManageAssignees)}
          disabled={!canManageAssignees}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
        >
          <UserCog className="size-4" />
          Manage assignees
        </button>
        <button
          type="button"
          onClick={() => closeAndRun(onView)}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-foreground hover:bg-muted"
        >
          <Eye className="size-4" />
          View board
        </button>
        <button
          type="button"
          onClick={() => closeAndRun(onOpenPipeline)}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-foreground hover:bg-muted"
        >
          <ChartNoAxesColumn className="size-4" />
          Board Overview
        </button>
        <div className="group/history relative">
          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-foreground hover:bg-muted group-hover/history:bg-muted"
          >
            <History className="size-4" />
            History
          </button>
          <div className="pointer-events-none absolute right-full top-0 z-50 mr-2 hidden group-hover/history:pointer-events-auto group-hover/history:block group-focus-within/history:pointer-events-auto group-focus-within/history:block">
            <CommonAuditHistory
              createdBy={board.createdByName || 'Recruitment'}
              createdAt={board.createdDate}
              updatedBy={board.updatedByName || 'Recruitment'}
              updatedAt={board.updatedDate}
            />
          </div>
        </div>
        <div className="my-1 border-t border-border" />
        <button
          type="button"
          onClick={() => closeAndRun(onDelete)}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-rose-500 hover:bg-rose-500/10 dark:text-rose-300"
        >
          <Trash2 className="size-4" />
          Delete
        </button>
      </PopoverContent>
    </Popover>
  )
}

function BoardFormDialog({
  open,
  board,
  onOpenChange,
  onSubmit,
}: {
  open: boolean
  board: RecruitmentBoard | null
  onOpenChange: (open: boolean) => void
  onSubmit: (payload: Pick<RecruitmentBoard, 'name' | 'status' | 'candidateCount'>) => void
}) {
  const [name, setName] = useState(board?.name ?? '')
  const [status, setStatus] = useState<BoardStatus>(board?.status ?? 'Enabled')
  const isEnabled = status === 'Enabled'

  useEffect(() => {
    setName(board?.name ?? '')
    setStatus(board?.status ?? 'Enabled')
  }, [board, open])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) return

    onSubmit({
      name: trimmedName,
      status,
      candidateCount: board?.candidateCount ?? 0,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? (
        <style>
          {`
            [data-slot="dialog-overlay"] {
              background-color: rgb(15 23 42 / 42%) !important;
              backdrop-filter: blur(1px);
            }
          `}
        </style>
      ) : null}
      <DialogContent
        showCloseButton={false}
        className="gap-0 overflow-hidden p-0 shadow-2xl sm:max-w-[700px]"
      >
        <button
          type="button"
          aria-label="Close"
          onClick={() => onOpenChange(false)}
          className="absolute right-5 top-5 z-10 flex size-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition hover:bg-muted hover:text-foreground"
        >
          <X className="size-4" />
        </button>
        <form onSubmit={handleSubmit}>
          <DialogHeader className="border-b border-border bg-background px-5 py-4 pr-14">
            <div className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-orange-500 text-white">
                <SquareKanban className="size-5" />
              </span>
              <div className="min-w-0">
                <DialogTitle className="text-lg font-bold leading-5">
                  {board ? 'Edit Hiring Board' : 'New Hiring Board'}
                </DialogTitle>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 px-5 py-5">
            <div className="space-y-1.5">
              <Label
                htmlFor="board-name"
                className="text-sm font-semibold text-black dark:text-white"
              >
                Board Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="board-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter board name"
                className="h-10 rounded-lg bg-background"
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-foreground">Board Enabled</p>
              </div>
              <Switch
                checked={isEnabled}
                onCheckedChange={(checked) => setStatus(checked ? 'Enabled' : 'Disabled')}
                className="data-checked:bg-green-600"
              />
            </div>

            <div className="flex items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-muted-foreground dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-white">
              <Info className="size-4 shrink-0 text-blue-600 dark:text-blue-300" />
              <p>
                After creating the board, use the assignee action to add recruiters and secure
                access.
              </p>
            </div>
          </div>

          <DialogFooter className="mx-0 mb-0 flex-row items-center justify-end gap-2 rounded-b-xl border-border bg-background px-5 py-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="h-9 px-4"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="h-9 bg-blue-600 px-4 text-white shadow-lg shadow-blue-600/20 hover:bg-blue-600/90 hover:text-white"
            >
              <Check className="size-4" />
              {board ? 'Save Changes' : 'Create Board'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function BoardViewDialog({
  board,
  onOpenChange,
}: {
  board: RecruitmentBoard | null
  onOpenChange: (open: boolean) => void
}) {
  const assigneesQuery = useBoardAssignees(board?.id, {
    page: 1,
    limit: 100,
    sortBy: 'assignedAt',
    sortOrder: 'DESC',
  })
  const assignedRecruiters =
    assigneesQuery.data?.items.map((assignee) => ({
      id: assignee.userId,
      name: assignee.userName,
      email: assignee.workEmail,
      role: 'Recruiter',
      secureAccess: assignee.hasSecureAccess,
    })) ??
    board?.assignedRecruiters ??
    []
  const secureCount = assignedRecruiters.filter((recruiter) => recruiter.secureAccess).length

  return (
    <Dialog open={Boolean(board)} onOpenChange={onOpenChange}>
      {board ? (
        <style>
          {`
            [data-slot="dialog-overlay"] {
              background-color: rgb(15 23 42 / 42%) !important;
              backdrop-filter: blur(1px);
            }
          `}
        </style>
      ) : null}
      <DialogContent
        showCloseButton={false}
        className="gap-0 overflow-hidden p-0 shadow-2xl sm:max-w-[640px]"
      >
        <button
          type="button"
          aria-label="Close"
          onClick={() => onOpenChange(false)}
          className="absolute right-5 top-5 z-10 flex size-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition hover:bg-muted hover:text-foreground"
        >
          <X className="size-4" />
        </button>

        <DialogHeader className="border-b border-border bg-background px-5 py-4 pr-14">
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-orange-500 text-white">
              <SquareKanban className="size-5" />
            </span>
            <div className="min-w-0">
              <DialogTitle className="text-lg font-bold leading-5">View Board</DialogTitle>
              <DialogDescription className="mt-0.5 text-xs leading-4">
                {board?.name ?? 'Board details'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 px-5 py-5">
          <div className="rounded-lg border border-border bg-muted/20 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="truncate text-lg font-bold text-foreground">{board?.name}</p>
              </div>
              {board ? <StatusBadge status={board.status} /> : null}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-border bg-background p-3">
              <p className="text-xs text-muted-foreground">Recruiters</p>
              <p className="mt-2 text-xl font-bold text-foreground">
                {assignedRecruiters.length}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-background p-3">
              <p className="text-xs text-muted-foreground">Secure access</p>
              <p className="mt-2 text-xl font-bold text-foreground">{secureCount}</p>
            </div>
            <div className="rounded-lg border border-border bg-background p-3">
              <p className="text-xs text-muted-foreground">Candidates</p>
              <p className="mt-2 text-xl font-bold text-foreground">{board?.candidateCount ?? 0}</p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-border bg-background p-3">
              <p className="text-xs text-muted-foreground">Created Date</p>
              <p className="mt-2 text-sm font-semibold text-foreground">{board?.createdDate}</p>
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {board?.createdByName || '-'}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-background p-3">
              <p className="text-xs text-muted-foreground">Updated Date</p>
              <p className="mt-2 text-sm font-semibold text-foreground">{board?.updatedDate}</p>
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {board?.updatedByName || '-'}
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-background">
            <div className="border-b border-border px-4 py-3">
              <p className="text-sm font-semibold text-foreground">Assigned Recruiters</p>
            </div>
            {board && assignedRecruiters.length > 0 ? (
              <div className="max-h-[220px] divide-y divide-border overflow-y-auto [scrollbar-gutter:stable] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-1.5">
                {assignedRecruiters.map((recruiter) => (
                  <div
                    key={recruiter.id}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-foreground">{recruiter.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{recruiter.email}</p>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 rounded-md border px-2.5 py-1 text-xs font-medium',
                        recruiter.secureAccess
                          ? 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/40 dark:text-white'
                          : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-white',
                      )}
                    >
                      {recruiter.secureAccess ? 'Secure Access Enabled' : 'Secure Access Disabled'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="px-4 py-6 text-sm text-muted-foreground">No recruiters assigned yet.</p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function BoardPipelineDialog({
  board,
  onOpenChange,
}: {
  board: RecruitmentBoard | null
  onOpenChange: (open: boolean) => void
}) {
  const stages = dummyPipelineStages
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    if (!board) setIsFullscreen(false)
  }, [board])

  return (
    <Dialog open={Boolean(board)} onOpenChange={onOpenChange}>
      {board ? (
        <style>
          {`
            [data-slot="dialog-overlay"] {
              background-color: rgb(15 23 42 / 42%) !important;
              backdrop-filter: blur(1px);
            }
          `}
        </style>
      ) : null}
      <DialogContent
        showCloseButton={false}
        className={cn(
          'flex max-h-[calc(100vh-2rem)] flex-col gap-0 overflow-hidden p-0 shadow-2xl sm:max-w-[980px]',
          isFullscreen &&
            'h-[calc(100vh-1rem)] max-h-[calc(100vh-1rem)] sm:max-w-[calc(100vw-1rem)]',
        )}
      >
        <div className="absolute right-5 top-5 z-10 flex items-center gap-2">
          <button
            type="button"
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Open fullscreen'}
            onClick={() => setIsFullscreen((current) => !current)}
            className="flex size-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            {isFullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
          </button>
          <button
            type="button"
            aria-label="Close"
            onClick={() => onOpenChange(false)}
            className="flex size-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <DialogHeader className="border-b border-border bg-background px-6 py-5 pr-24">
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-orange-500 text-white">
              <SquareKanban className="size-5" />
            </span>
            <div className="min-w-0">
              <DialogTitle className="truncate text-base font-bold leading-5 text-foreground">
                {board?.name ?? 'Hiring pipeline'}
              </DialogTitle>
              <DialogDescription className="mt-0.5 truncate text-xs leading-4">
                {board?.name.replace(/\s*Hiring$/i, '') ?? 'Pipeline'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-x-auto border-b border-border bg-background px-6 py-6 [scrollbar-gutter:stable] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:h-1.5">
          <div
            className={cn(
              'grid min-w-[780px] grid-cols-3 gap-4',
              isFullscreen && 'h-full min-w-[900px]',
            )}
          >
            {stages.map((stage) => (
              <section
                key={stage.id}
                className={cn(
                  'min-h-[330px] rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-4 dark:border-slate-800 dark:bg-slate-900/70',
                  isFullscreen && 'min-h-full',
                )}
              >
                <h3 className="text-xs font-bold leading-4 text-slate-800 dark:text-slate-100">
                  {stage.title}
                </h3>

                {stage.candidates.length === 0 ? (
                  <p className="mt-2 text-xs font-medium text-slate-400 dark:text-slate-500">
                    No candidates
                  </p>
                ) : (
                  <div className="mt-2 space-y-2">
                    {stage.candidates.map((candidate) => (
                      <div
                        key={candidate.id}
                        className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-800 dark:bg-slate-950"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-teal-500 text-xs font-bold text-white">
                          {getInitials(candidate.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold leading-4 text-slate-900 dark:text-slate-100">
                            {candidate.name}
                          </p>
                          <p className="text-[11px] leading-3 text-slate-500 dark:text-slate-400">
                            {candidate.note}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>
        </div>

        <DialogFooter className="mx-0 mb-0 flex-row items-center justify-end gap-2 rounded-b-xl border-border bg-background px-5 py-4 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            className="h-9 rounded-lg px-4"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function AssigneeManagementDialog({
  board,
  onOpenChange,
}: {
  board: RecruitmentBoard | null
  onOpenChange: (open: boolean) => void
}) {
  const { user } = useAuth()
  const [selectedRecruiters, setSelectedRecruiters] = useState<Record<string, Recruiter>>({})
  const [removeRecruiter, setRemoveRecruiter] = useState<Recruiter | null>(null)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search, 350)
  const assigneesQuery = useBoardAssignees(board?.id, {
    page: 1,
    limit: 100,
    sortBy: 'assignedAt',
    sortOrder: 'DESC',
  })
  const usersQuery = useRecruitmentUsers(
    {
      search: debouncedSearch.trim() || undefined,
      employmentStatus: 'active',
      sortBy: 'firstName',
      sortOrder: 'ASC',
      limit: 100,
      offset: 0,
    },
    Boolean(board),
  )
  const assignMutation = useAssignBoardAssignees()
  const updateAssigneeMutation = useUpdateBoardAssignee()
  const removeAssigneeMutation = useRemoveBoardAssignee()
  const canManageAssignees = Boolean(user?.isSuperAdmin)
  const boardAllowsChanges = board?.status === 'Enabled'
  const controlsDisabled = !canManageAssignees || !boardAllowsChanges
  const isSavingAssignments =
    assignMutation.isPending || updateAssigneeMutation.isPending || removeAssigneeMutation.isPending
  const originalAssignees = assigneesQuery.data?.items ?? []
  const originalByUserId = useMemo(
    () => new Map(originalAssignees.map((assignee) => [assignee.userId, assignee])),
    [originalAssignees],
  )

  useEffect(() => {
    if (assigneesQuery.data) {
      const nextSelected = Object.fromEntries(
        assigneesQuery.data.items.map((assignee) => [
          assignee.userId,
          {
            id: assignee.userId,
            name: assignee.userName,
            email: assignee.workEmail,
            role: 'Recruiter',
            secureAccess: assignee.hasSecureAccess,
          },
        ]),
      )
      setSelectedRecruiters(nextSelected)
      return
    }

    const nextSelected = Object.fromEntries(
      (board?.assignedRecruiters ?? []).map((recruiter) => [recruiter.id, recruiter]),
    )
    setSelectedRecruiters(nextSelected)
  }, [assigneesQuery.data, board])

  useEffect(() => {
    setSearch('')
  }, [board])

  const assignedRecruiters = Object.values(selectedRecruiters)
  const recruiterOptions = usersQuery.data?.items.map(toRecruiterFromUser) ?? []
  const filteredRecruiters = recruiterOptions.filter((recruiter) => {
    const query = search.trim().toLowerCase()
    if (!query) return true

    return `${recruiter.name} ${recruiter.email}`.toLowerCase().includes(query)
  })

  const toggleRecruiter = (recruiter: Recruiter, checked: boolean) => {
    if (controlsDisabled || isSavingAssignments) return
    setSelectedRecruiters((current) => {
      const next = { ...current }
      if (checked) {
        next[recruiter.id] = recruiter
      } else {
        delete next[recruiter.id]
      }
      return next
    })
  }

  const toggleSecureAccess = (recruiter: Recruiter, checked: boolean) => {
    if (!board || controlsDisabled || isSavingAssignments) return
    const original = originalByUserId.get(recruiter.id)

    setSelectedRecruiters((current) => ({
      ...current,
      [recruiter.id]: {
        ...(current[recruiter.id] ?? recruiter),
        secureAccess: checked,
      },
    }))

    if (!original || original.hasSecureAccess === checked) return

    updateAssigneeMutation.mutate(
      {
        boardId: board.id,
        userId: recruiter.id,
        hasSecureAccess: checked,
      },
      {
        onError: () => {
          setSelectedRecruiters((current) => ({
            ...current,
            [recruiter.id]: {
              ...(current[recruiter.id] ?? recruiter),
              secureAccess: original.hasSecureAccess,
            },
          }))
        },
      },
    )
  }

  const requestRemoveRecruiter = (recruiter: Recruiter) => {
    if (controlsDisabled || isSavingAssignments) return
    setRemoveRecruiter(recruiter)
  }

  const handleSaveAssignments = async () => {
    if (!board || controlsDisabled || isSavingAssignments) return

    const selected = Object.values(selectedRecruiters)
    const newAssignees = selected.filter((recruiter) => !originalByUserId.has(recruiter.id))

    if (newAssignees.length === 0) {
      onOpenChange(false)
      return
    }

    try {
      await assignMutation.mutateAsync({
        boardId: board.id,
        assignees: newAssignees.map((recruiter) => ({
          userId: recruiter.id,
          hasSecureAccess: recruiter.secureAccess,
        })),
      })
      onOpenChange(false)
    } catch {
      // Toasts are emitted by the mutation hook.
    }
  }

  const handleConfirmRemove = () => {
    if (!board || !removeRecruiter || controlsDisabled || isSavingAssignments) return

    const recruiter = removeRecruiter
    const isPersisted = originalByUserId.has(recruiter.id)

    if (!isPersisted) {
      toggleRecruiter(recruiter, false)
      setRemoveRecruiter(null)
      return
    }

    removeAssigneeMutation.mutate(
      {
        boardId: board.id,
        userId: recruiter.id,
      },
      {
        onSuccess: () => {
          setSelectedRecruiters((current) => {
            const next = { ...current }
            delete next[recruiter.id]
            return next
          })
          setRemoveRecruiter(null)
        },
      },
    )
  }

  const pendingNewAssigneeCount = assignedRecruiters.filter(
    (recruiter) => !originalByUserId.has(recruiter.id),
  ).length

  const renderQueryState = (
    title: string,
    onRetry: () => void,
    retrying: boolean,
  ) => (
    <div className="flex items-center justify-between gap-3 px-4 py-6 text-sm">
      <p className="text-muted-foreground">{title}</p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onRetry}
        disabled={retrying}
        className="h-8 px-3"
      >
        {retrying ? <Loader2 className="size-3.5 animate-spin" /> : null}
        Retry
      </Button>
    </div>
  )

  const avatarPalette = [
    'bg-fuchsia-500',
    'bg-sky-500',
    'bg-violet-500',
    'bg-teal-500',
    'bg-amber-600',
    'bg-emerald-500',
  ]

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()

  const renderAvatar = (recruiter: Recruiter, index: number) => (
    <span
      className={cn(
        'flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white',
        avatarPalette[index % avatarPalette.length],
      )}
    >
      {getInitials(recruiter.name)}
    </span>
  )

  return (
    <Dialog open={Boolean(board)} onOpenChange={onOpenChange}>
      {board ? (
        <style>
          {`
            [data-slot="dialog-overlay"] {
              background-color: rgb(15 23 42 / 42%) !important;
              backdrop-filter: blur(1px);
            }
          `}
        </style>
      ) : null}
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[calc(100vh-3rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-[700px]"
      >
        <button
          type="button"
          aria-label="Close"
          onClick={() => onOpenChange(false)}
          className="absolute right-5 top-5 z-10 flex size-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition hover:bg-muted hover:text-foreground"
        >
          <X className="size-4" />
        </button>

        <DialogHeader className="border-b border-border bg-background px-5 py-4 pr-14">
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-orange-500 text-white">
              <UserCog className="size-5" />
            </span>
            <div className="min-w-0">
              <DialogTitle className="text-lg font-bold leading-5">Manage Assignees</DialogTitle>
              <DialogDescription className="mt-0.5 text-xs leading-4">
                {board?.name ?? 'Board'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 [scrollbar-gutter:stable] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-1.5">
          {!canManageAssignees ? (
            <div className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
              Only super admins can change board assignees.
            </div>
          ) : null}
          {board && !boardAllowsChanges ? (
            <div className="mb-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200">
              Disabled boards cannot be modified.
            </div>
          ) : null}
          <div className="mb-3 flex items-center justify-between gap-4 text-sm">
            <p className="font-semibold text-foreground">
              {assignedRecruiters.length} recruiters assigned
            </p>
            <p className="text-xs text-muted-foreground">
              {pendingNewAssigneeCount > 0
                ? `${pendingNewAssigneeCount} pending assignment${pendingNewAssigneeCount === 1 ? '' : 's'}`
                : 'Secure access is optional per recruiter'}
            </p>
          </div>

          <div className="overflow-hidden rounded-lg border border-border">
            {assigneesQuery.isError ? (
              renderQueryState(
                'Unable to load assigned recruiters.',
                () => {
                  void assigneesQuery.refetch()
                },
                assigneesQuery.isFetching,
              )
            ) : assigneesQuery.isLoading ? (
              <div className="flex items-center gap-2 px-4 py-6 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                Loading assigned recruiters
              </div>
            ) : assignedRecruiters.length === 0 ? (
              <div className="px-4 py-6 text-sm text-muted-foreground">
                No recruiters assigned yet.
              </div>
            ) : (
              <div className="max-h-[184px] divide-y divide-border overflow-y-auto [scrollbar-gutter:stable] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-1.5">
                {assignedRecruiters.map((recruiter, index) => (
                  <div
                    key={recruiter.id}
                    className="grid grid-cols-[1fr_auto_auto] items-center gap-3 px-4 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {renderAvatar(recruiter, index)}
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold text-foreground">
                          {recruiter.name}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {recruiter.email}
                        </span>
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => toggleSecureAccess(recruiter, !recruiter.secureAccess)}
                      disabled={controlsDisabled || isSavingAssignments}
                      className={cn(
                        'h-8 gap-1.5 rounded-md px-3 text-xs font-medium',
                        recruiter.secureAccess
                          ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 hover:text-blue-800 dark:border-blue-800 dark:bg-blue-950/40 dark:text-white dark:hover:bg-blue-950/60 dark:hover:text-white'
                          : 'border-slate-200 bg-background text-slate-600 hover:bg-slate-50 hover:text-slate-800 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800 dark:hover:text-white',
                      )}
                    >
                      {recruiter.secureAccess ? (
                        <ShieldCheck className="size-3.5" />
                      ) : (
                        <ShieldOff className="size-3.5" />
                      )}
                      Secure access
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      aria-label={`Remove ${recruiter.name}`}
                      onClick={() => requestRemoveRecruiter(recruiter)}
                      disabled={controlsDisabled || isSavingAssignments}
                      className="size-8 cursor-pointer rounded-lg text-red-500 hover:bg-red-50 hover:text-red-600"
                    >
                      <X className="size-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="relative my-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search recruiters by name or email"
              className="h-9 rounded-lg bg-background pl-9 text-sm [&::-webkit-search-cancel-button]:cursor-pointer"
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-sm">
            <p className="font-semibold text-foreground">All recruiters</p>
          </div>

          <div className="mt-2 overflow-hidden rounded-lg border border-border">
            <div className="max-h-[372px] divide-y divide-border overflow-y-auto [scrollbar-gutter:stable] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-1.5">
              {usersQuery.isError ? (
                renderQueryState(
                  'Unable to load recruiters.',
                  () => {
                    void usersQuery.refetch()
                  },
                  usersQuery.isFetching,
                )
              ) : usersQuery.isLoading || usersQuery.isFetching ? (
                <div className="flex items-center gap-2 px-4 py-6 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" />
                  Loading recruiters
                </div>
              ) : filteredRecruiters.length === 0 ? (
                <div className="px-4 py-6 text-sm text-muted-foreground">
                  No recruiters found.
                </div>
              ) : (
                filteredRecruiters.map((recruiter, index) => {
                  const selected = Boolean(selectedRecruiters[recruiter.id])

                  return (
                    <div
                      key={recruiter.id}
                      className="grid grid-cols-[24px_1fr] items-center gap-3 px-3 py-3"
                    >
                      <Input
                        type="checkbox"
                        checked={selected}
                        disabled={controlsDisabled || isSavingAssignments}
                        onChange={(event) => toggleRecruiter(recruiter, event.target.checked)}
                        className="size-4 p-0"
                      />
                      <div className="flex min-w-0 items-center gap-3">
                        {renderAvatar(recruiter, index)}
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-bold text-foreground">
                            {recruiter.name}
                          </span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {recruiter.email}
                          </span>
                        </span>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="mx-0 mb-0 flex-row items-center justify-end gap-3 rounded-b-xl border-border bg-background px-6 py-4 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSavingAssignments}
            className="h-9 px-4"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={controlsDisabled || isSavingAssignments || pendingNewAssigneeCount === 0}
            className="h-9 bg-blue-600 px-5 text-white shadow-lg shadow-blue-600/20 hover:bg-blue-600/90 hover:text-white"
            onClick={handleSaveAssignments}
          >
            {isSavingAssignments ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Check className="size-4" />
            )}
            Assign Selected
          </Button>
        </DialogFooter>
      </DialogContent>
      <ConfirmDialog
        open={Boolean(removeRecruiter)}
        title="Remove assignee"
        message={`Remove ${removeRecruiter?.name ?? 'this recruiter'} from ${board?.name ?? 'this board'}?`}
        confirmLabel="Remove"
        loading={removeAssigneeMutation.isPending}
        variant="destructive"
        onCancel={() => setRemoveRecruiter(null)}
        onConfirm={handleConfirmRemove}
      />
    </Dialog>
  )
}

export function RecruitmentBoardsPage() {
  const { user } = useAuth()
  const [boards, setBoards] = useState<RecruitmentBoard[]>([])
  const [filters, setFilters] = useState(defaultFilters)
  const [sorting, setSorting] = useState<CommonTableSorting | null>({
    columnId: 'updatedDate',
    direction: 'desc',
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState<(typeof pageSizeOptions)[number]>(10)
  const [formOpen, setFormOpen] = useState(false)
  const [viewBoard, setViewBoard] = useState<RecruitmentBoard | null>(null)
  const [editingBoard, setEditingBoard] = useState<RecruitmentBoard | null>(null)
  const [assigneeBoard, setAssigneeBoard] = useState<RecruitmentBoard | null>(null)
  const [pipelineBoard, setPipelineBoard] = useState<RecruitmentBoard | null>(null)
  const [deleteBoard, setDeleteBoard] = useState<RecruitmentBoard | null>(null)
  const debouncedBoardSearch = useDebouncedValue(filters.search, 350)
  const createBoardMutation = useCreateRecruitmentBoard()
  const updateBoardMutation = useUpdateRecruitmentBoard()
  const deleteBoardMutation = useDeleteRecruitmentBoard()
  const boardQuery = useMemo<BoardQuery>(
    () => ({
      page: currentPage,
      limit: pageSize,
      search: debouncedBoardSearch.trim() || undefined,
      isEnabled: filters.status === 'all' ? undefined : filters.status === 'Enabled',
      sortBy: sorting ? (boardSortByMap[sorting.columnId] ?? 'updatedAt') : 'updatedAt',
      sortOrder: sorting?.direction === 'asc' ? 'ASC' : 'DESC',
    }),
    [currentPage, debouncedBoardSearch, filters.status, pageSize, sorting],
  )
  const boardsQuery = useRecruitmentBoards(boardQuery)

  useEffect(() => {
    if (!boardsQuery.data) return
    setBoards(boardsQuery.data.items.map(toRecruitmentBoard))
  }, [boardsQuery.data])

  const filteredBoards = useMemo(() => {
    return boards
  }, [boards])

  const sortedBoards = useMemo(() => {
    return filteredBoards
  }, [filteredBoards])

  const totalItems = boardsQuery.data?.total ?? sortedBoards.length
  const totalPages = Math.max(boardsQuery.data?.totalPages ?? Math.ceil(totalItems / pageSize), 1)
  const safeCurrentPage = Math.min(currentPage, totalPages)
  const startIndex = (safeCurrentPage - 1) * pageSize
  const paginatedBoards = sortedBoards
  const boardMutationLoading =
    createBoardMutation.isPending || updateBoardMutation.isPending || deleteBoardMutation.isPending
  const canManageBoards = Boolean(user?.isSuperAdmin)

  const handleBoardSubmit = (
    payload: Pick<RecruitmentBoard, 'name' | 'status' | 'candidateCount'>,
  ) => {
    if (boardMutationLoading) return

    if (editingBoard) {
      updateBoardMutation.mutate(
        {
          id: editingBoard.id,
          data: {
            name: payload.name,
            isEnabled: payload.status === 'Enabled',
          },
        },
        {
          onSuccess: () => {
            setEditingBoard(null)
            setFormOpen(false)
          },
        },
      )
      return
    }

    createBoardMutation.mutate(
      {
        name: payload.name,
        isEnabled: payload.status === 'Enabled',
      },
      {
        onSuccess: () => {
          setEditingBoard(null)
          setFormOpen(false)
        },
      },
    )
  }

  const columns = useMemo<CommonTableColumn<RecruitmentBoard>[]>(
    () => [
      {
        id: 'name',
        header: 'BOARD NAME',
        sortable: true,
        headerClassName: 'w-[360px] min-w-[360px]',
        cellClassName: 'w-[360px] min-w-[360px] py-3',
        render: (board) => <p className="font-bold leading-4 text-foreground">{board.name}</p>,
      },
      {
        id: 'status',
        header: 'STATUS',
        sortable: true,
        headerClassName: 'w-[200px] min-w-[200px]',
        cellClassName: 'w-[200px] min-w-[200px] py-3',
        render: (board) => <StatusBadge status={board.status} />,
      },
      {
        id: 'assignedRecruiters',
        header: 'RECRUITERS',
        sortable: true,
        headerClassName: 'w-[240px] min-w-[240px]',
        cellClassName: 'w-[240px] min-w-[240px] py-3',
        render: (board) => <BoardRecruiterSummary board={board} />,
      },
      {
        id: 'candidateCount',
        header: 'CANDIDATES',
        sortable: true,
        headerClassName: 'w-[240px] min-w-[240px]',
        cellClassName: 'w-[240px] min-w-[240px] py-3',
        render: (board) => (
          <div>
            <p className="font-semibold text-foreground">{board.candidateCount}</p>
            <p className="text-sm leading-4 text-foreground">assigned</p>
          </div>
        ),
      },
      {
        id: 'actions',
        header: 'ACTIONS',
        headerClassName: 'w-[180px] min-w-[180px] text-center',
        cellClassName: 'w-[180px] min-w-[180px] py-3 pr-4',
        render: (board) => (
          <div className="flex justify-center">
            <RecruitmentBoardActionMenu
              board={board}
              canManageAssignees={canManageBoards}
              onView={() => setViewBoard(board)}
              onEdit={() => {
                setEditingBoard(board)
                setFormOpen(true)
              }}
              onManageAssignees={() => setAssigneeBoard(board)}
              onOpenPipeline={() => setPipelineBoard(board)}
              onDelete={() => setDeleteBoard(board)}
            />
          </div>
        ),
      },
    ],
    [canManageBoards],
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            Recruitment <span className="px-1 text-muted-foreground/70">/</span>{' '}
            <span className="font-medium text-foreground">Hiring Boards</span>
          </p>
          <h2 className="mt-3 text-2xl font-bold text-foreground">
            Hiring<span className="text-blue-700 dark:text-blue-300"> Boards</span>
          </h2>
          <p className="text-[15px] text-muted-foreground">
            Each board belongs to one job and has explicit recruiter memberships.
          </p>
        </div>
        <Button
          className="h-9 rounded-lg bg-blue-600 px-4 text-white shadow-lg shadow-blue-600/20 hover:bg-blue-600/90 hover:text-white sm:self-end"
          onClick={() => {
            setEditingBoard(null)
            setFormOpen(true)
          }}
        >
          <Plus className="size-4" />
          New Board
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[
          {
            label: 'Boards',
            value: totalItems,
            Icon: SquareKanban,
            iconClassName:
              'bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-300',
          },
          {
            label: 'Enabled',
            value: boardsQuery.data?.boardenabledcount ?? boards.filter((board) => board.status === 'Enabled').length,
            Icon: Check,
            iconClassName:
              'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300',
          },
          {
            label: 'Assigned candidates',
            value: boardsQuery.data?.boardassignedcandiates ?? boards.reduce((total, board) => total + board.candidateCount, 0),
            Icon: Users,
            iconClassName: 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-300',
          },
        ].map(({ Icon, iconClassName, label, value }) => (
          <div key={label} className="rounded-lg border border-border bg-card p-5 shadow-sm">
            <div className="flex items-start gap-4">
              <span
                className={cn(
                  'flex size-9 shrink-0 items-center justify-center rounded-lg',
                  iconClassName,
                )}
                >
                <Icon className="size-4" />
              </span>
              <div>
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="mt-1 text-2xl font-bold leading-none text-foreground">{value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 md:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={filters.search}
            onChange={(event) => {
              setFilters((current) => ({ ...current, search: event.target.value }))
              setCurrentPage(1)
            }}
            placeholder="Search board name"
            className="h-10 rounded-lg bg-card pl-9 text-sm [&::-webkit-search-cancel-button]:cursor-pointer"
          />
        </div>

        <NativeSelect
          value={filters.status}
          onChange={(event) => {
            setFilters((current) => ({
              ...current,
              status: event.target.value as BoardFilterStatus,
            }))
            setCurrentPage(1)
          }}
          className="w-full md:w-[190px] [&_[data-slot=native-select]]:h-10"
        >
          <NativeSelectOption value="all">Status: all</NativeSelectOption>
          <NativeSelectOption value="Enabled">Enabled</NativeSelectOption>
          <NativeSelectOption value="Disabled">Disabled</NativeSelectOption>
        </NativeSelect>
      </div>

      <CommonTable
        columns={columns}
        data={paginatedBoards}
        getRowKey={(board) => board.id}
        sorting={sorting}
        onSortingChange={(nextSorting) => {
          setSorting(nextSorting)
          setCurrentPage(1)
        }}
        loading={boardsQuery.isLoading || boardsQuery.isFetching}
        emptyIcon={<SearchX className="size-5" />}
        emptyTitle="No boards found"
        emptyDescription="Try adjusting the board name search or status filter."
        minWidthClassName="min-w-[1120px]"
        pagination={{
          currentPage: safeCurrentPage,
          pageSize,
          pageSizeOptions,
          totalItems,
          totalPages,
          startItem: totalItems === 0 ? 0 : startIndex + 1,
          endItem: Math.min(startIndex + pageSize, totalItems),
          onPageChange: setCurrentPage,
          onPageSizeChange: (nextPageSize) => {
            setPageSize(nextPageSize as (typeof pageSizeOptions)[number])
            setCurrentPage(1)
          },
        }}
      />

      <BoardFormDialog
        open={formOpen}
        board={editingBoard}
        onOpenChange={(open) => {
          if (boardMutationLoading) return
          setFormOpen(open)
          if (!open) setEditingBoard(null)
        }}
        onSubmit={handleBoardSubmit}
      />

      <BoardViewDialog
        board={viewBoard}
        onOpenChange={(open) => {
          if (!open) setViewBoard(null)
        }}
      />

      <AssigneeManagementDialog
        board={assigneeBoard}
        onOpenChange={(open) => {
          if (!open) setAssigneeBoard(null)
        }}
      />

      <BoardPipelineDialog
        board={pipelineBoard}
        onOpenChange={(open) => {
          if (!open) setPipelineBoard(null)
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteBoard)}
        title="Delete board"
        message={`Are you sure you want to delete ${deleteBoard?.name ?? 'this board'}? This removes the board listing and its memberships.`}
        confirmLabel="Delete"
        loading={deleteBoardMutation.isPending}
        variant="destructive"
        onCancel={() => setDeleteBoard(null)}
        onConfirm={() => {
          if (!deleteBoard || deleteBoardMutation.isPending) return
          deleteBoardMutation.mutate(deleteBoard.id, {
            onSuccess: () => setDeleteBoard(null),
          })
        }}
      />
    </div>
  )
}
