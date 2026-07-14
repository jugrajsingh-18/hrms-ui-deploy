import { useMemo, useState } from 'react'
import { ArrowRight, BriefcaseBusiness, Check, CircleAlert, Search, Shield, UserRound, X } from 'lucide-react'

import { getCandidateInitials, getUserOptionColorClassName } from '@/features/recruitment/candidates/utils/candidateUi'
import { Button } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { SimpleSelect } from '@/shared/components/ui/simple-select'
import { cn } from '@/shared/utils'

type CandidateDialogUser = {
  id: string
  name: string
}

type PeopleSelectorProps = {
  users: CandidateDialogUser[]
  selectedIds: string[]
  searchPlaceholder: string
  helperText: string
  emptyMessage?: string
  disabled?: boolean
  onChange: (nextSelectedIds: string[]) => void
}

function SelectionCheckbox({
  checked,
  disabled = false,
}: {
  checked: boolean
  disabled?: boolean
}) {
  return (
    <span
      className={cn(
        'flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors',
        checked
          ? 'border-blue-500 bg-blue-500 text-white shadow-sm shadow-blue-500/30'
          : 'border-border bg-background text-transparent',
        disabled && 'opacity-50',
      )}
      aria-hidden="true"
    >
      <Check className="size-3.5" />
    </span>
  )
}

type CandidateAssignmentDialogProps = {
  open: boolean
  title: string
  description: string
  actionLabel: string
  selectedAssigneeIds: string[]
  users: CandidateDialogUser[]
  loading?: boolean
  infoMessage?: string
  helperText?: string
  onSelectedAssigneeIdsChange: (selectedIds: string[]) => void
  onClose: () => void
  onSubmit: () => void
}

type CandidateAccessDialogProps = {
  open: boolean
  title: string
  description: string
  selectedAccessIds: string[]
  users: CandidateDialogUser[]
  loading?: boolean
  helperText?: string
  infoMessage?: string
  actionLabel?: string
  onSelectedAccessIdsChange: (selectedIds: string[]) => void
  onClose: () => void
  onSubmit: () => void
}

type MoveCandidatesToBoardDialogProps = {
  open: boolean
  selectedCount: number
  boards: CandidateDialogUser[]
  selectedBoardId: string
  availableAssignees: CandidateDialogUser[]
  selectedAssigneeIds: string[]
  loading?: boolean
  assigneesLoading?: boolean
  onSelectedBoardIdChange: (boardId: string) => void
  onSelectedAssigneeIdsChange: (selectedIds: string[]) => void
  onClose: () => void
  onSubmit: () => void
}

function SelectorCard({
  user,
  checked,
  onToggle,
}: {
  user: CandidateDialogUser
  checked: boolean
  onToggle: () => void
}) {
  return (
    <label
      className={cn(
        'flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-3 transition-colors',
        checked
          ? 'border-blue-500/60 bg-blue-500/10 shadow-sm shadow-blue-500/10'
          : 'border-border bg-background hover:border-blue-500/30 hover:bg-muted/40',
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        className="sr-only"
      />
      <SelectionCheckbox checked={checked} />
      <span
        className={cn(
          'flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold',
          getUserOptionColorClassName(user.id),
        )}
      >
        {getCandidateInitials(user.name)}
      </span>
      <span className="min-w-0 truncate text-sm font-medium text-foreground">{user.name}</span>
    </label>
  )
}

function PeopleSelector({
  users,
  selectedIds,
  searchPlaceholder,
  helperText,
  emptyMessage = 'No users available.',
  disabled = false,
  onChange,
}: PeopleSelectorProps) {
  const [searchTerm, setSearchTerm] = useState('')

  const filteredUsers = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase()
    if (!normalizedSearch) {
      return users
    }

    return users.filter((user) => user.name.toLowerCase().includes(normalizedSearch))
  }, [searchTerm, users])

  const handleToggle = (userId: string) => {
    onChange(
      selectedIds.includes(userId)
        ? selectedIds.filter((id) => id !== userId)
        : [...selectedIds, userId],
    )
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{helperText}</p>
        <div className="flex items-center gap-3 text-sm">
          <button
            type="button"
            className="font-semibold text-blue-500 transition-colors hover:text-blue-400"
            disabled={disabled || users.length === 0}
            onClick={() => onChange(users.map((user) => user.id))}
          >
            Select all
          </button>
          <button
            type="button"
            className="font-semibold text-muted-foreground transition-colors hover:text-foreground"
            disabled={disabled}
            onClick={() => onChange([])}
          >
            Clear
          </button>
        </div>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder={searchPlaceholder}
          disabled={disabled}
          className="h-11 rounded-xl pl-10"
        />
      </div>

      {filteredUsers.length > 0 ? (
        <div className="grid max-h-[320px] gap-2.5 overflow-y-auto pr-1 md:grid-cols-2">
          {filteredUsers.map((user) => (
            <SelectorCard
              key={user.id}
              user={user}
              checked={selectedIds.includes(user.id)}
              onToggle={() => handleToggle(user.id)}
            />
          ))}
        </div>
      ) : (
        <div className="flex min-h-24 items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 px-4 text-center text-sm text-muted-foreground">
          {emptyMessage}
        </div>
      )}
    </div>
  )
}

export function CandidateAssignmentDialog({
  open,
  title,
  description,
  actionLabel,
  selectedAssigneeIds,
  users,
  loading = false,
  infoMessage,
  helperText,
  onSelectedAssigneeIdsChange,
  onClose,
  onSubmit,
}: CandidateAssignmentDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(nextOpen) => (!nextOpen ? onClose() : undefined)}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[calc(100vh-2rem)] w-[min(1120px,calc(100vw-2rem))] max-w-none flex-col gap-0 overflow-hidden rounded-[28px] border border-border bg-card p-0 sm:max-w-[min(1120px,calc(100vw-2rem))]"
      >
        <DialogHeader className="border-b border-border px-6 py-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-sm">
                <BriefcaseBusiness className="size-5" />
              </span>
              <div>
                <DialogTitle className="text-[1.65rem] font-bold tracking-[-0.02em] text-foreground">
                  {title}
                </DialogTitle>
                <DialogDescription className="mt-1 text-sm text-muted-foreground">
                  {description}
                </DialogDescription>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>
        </DialogHeader>

        <div className="space-y-4 overflow-y-auto px-6 py-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">
              Assigned recruiters <span className="text-rose-500">*</span>
            </label>
            <PeopleSelector
              users={users}
              selectedIds={selectedAssigneeIds}
              searchPlaceholder="Search users..."
              helperText={helperText || `${users.length} users available - multiple selection allowed`}
              onChange={onSelectedAssigneeIdsChange}
            />
          </div>

          {infoMessage ? (
            <div className="flex items-start gap-3 rounded-2xl border border-blue-500/20 bg-blue-500/10 px-4 py-3">
              <CircleAlert className="mt-0.5 size-4 shrink-0 text-blue-500" />
              <p className="text-sm leading-5 text-blue-700 dark:text-blue-200">{infoMessage}</p>
            </div>
          ) : null}
        </div>

        <DialogFooter className="mt-0 border-t border-border bg-card px-6 pt-4 pb-6">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            className="bg-blue-500 text-white hover:bg-blue-500/90"
            onClick={onSubmit}
            disabled={loading}
          >
            {loading ? 'Saving...' : actionLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function CandidateAccessDialog({
  open,
  title,
  description,
  selectedAccessIds,
  users,
  loading = false,
  helperText,
  infoMessage,
  actionLabel = 'Save Access',
  onSelectedAccessIdsChange,
  onClose,
  onSubmit,
}: CandidateAccessDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(nextOpen) => (!nextOpen ? onClose() : undefined)}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[calc(100vh-2rem)] w-[min(1120px,calc(100vw-2rem))] max-w-none flex-col gap-0 overflow-hidden rounded-[28px] border border-border bg-card p-0 sm:max-w-[min(1120px,calc(100vw-2rem))]"
      >
        <DialogHeader className="border-b border-border px-6 py-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-sm">
                <Shield className="size-5" />
              </span>
              <div>
                <DialogTitle className="text-[1.65rem] font-bold tracking-[-0.02em] text-foreground">
                  {title}
                </DialogTitle>
                <DialogDescription className="mt-1 text-sm text-muted-foreground">
                  {description}
                </DialogDescription>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>
        </DialogHeader>

        <div className="space-y-4 overflow-y-auto px-6 py-4">
          <div className="flex items-start gap-3 rounded-2xl border border-blue-500/20 bg-blue-500/10 px-4 py-3">
            <CircleAlert className="mt-0.5 size-4 shrink-0 text-blue-500" />
            <p className="text-sm leading-5 text-blue-700 dark:text-blue-200">
              {infoMessage || 'These are direct grants for this candidate. Board inheritance remains managed separately.'}
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">Users with direct secure access</label>
            <PeopleSelector
              users={users}
              selectedIds={selectedAccessIds}
              searchPlaceholder="Search users..."
              helperText={helperText || `${users.length} users available - multiple selection allowed`}
              onChange={onSelectedAccessIdsChange}
            />
          </div>
        </div>

        <DialogFooter className="mt-0 border-t border-border bg-card px-6 pt-4 pb-6">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            className="bg-blue-500 text-white hover:bg-blue-500/90"
            onClick={onSubmit}
            disabled={loading}
          >
            {loading ? 'Saving...' : actionLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function CandidateSelectionBadge({ count }: { count: number }) {
  return (
    <span className="inline-flex h-10 items-center gap-2 rounded-xl border border-blue-500/20 bg-blue-500/10 px-3.5 text-sm font-medium text-blue-700 dark:text-blue-200">
      <UserRound className="size-4" />
      {count} selected
    </span>
  )
}

export function MoveCandidatesToBoardDialog({
  open,
  selectedCount,
  boards,
  selectedBoardId,
  availableAssignees,
  selectedAssigneeIds,
  loading = false,
  assigneesLoading = false,
  onSelectedBoardIdChange,
  onSelectedAssigneeIdsChange,
  onClose,
  onSubmit,
}: MoveCandidatesToBoardDialogProps) {
  const hasBoardSelection = Boolean(selectedBoardId)

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => (!nextOpen ? onClose() : undefined)}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[calc(100vh-2rem)] w-[min(1120px,calc(100vw-2rem))] max-w-none flex-col gap-0 overflow-hidden rounded-[28px] border border-border bg-card p-0 sm:max-w-[min(1120px,calc(100vw-2rem))]"
      >
        <DialogHeader className="border-b border-border px-6 py-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-sm">
                <BriefcaseBusiness className="size-5" />
              </span>
              <div>
                <DialogTitle className="text-[1.65rem] font-bold tracking-[-0.02em] text-foreground">
                  Move To Board
                </DialogTitle>
                <DialogDescription className="mt-1 text-sm text-muted-foreground">
                  {selectedCount} {selectedCount === 1 ? 'candidate' : 'candidates'} selected
                </DialogDescription>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>
        </DialogHeader>

        <div className="space-y-4 overflow-y-auto px-6 py-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">
              Board <span className="text-rose-500">*</span>
            </label>
            <SimpleSelect
              className="w-full"
              value={selectedBoardId}
              onChange={onSelectedBoardIdChange}
              disabled={loading}
              placeholder="Select board"
              options={[
                { value: '', label: 'Select board' },
                ...boards.map((board) => ({
                  value: board.id,
                  label: board.name,
                })),
              ]}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">
              Assign to <span className="text-rose-500">*</span>
            </label>
            {hasBoardSelection ? (
              <PeopleSelector
                users={availableAssignees}
                selectedIds={selectedAssigneeIds}
                searchPlaceholder="Search assignees..."
                helperText={
                  assigneesLoading
                    ? 'Loading board assignees...'
                    : `${availableAssignees.length} users available - multiple selection allowed`
                }
                emptyMessage={
                  assigneesLoading
                    ? 'Loading board assignees...'
                    : 'No assignees found for the selected board.'
                }
                disabled={assigneesLoading}
                onChange={onSelectedAssigneeIdsChange}
              />
            ) : (
              <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-4 py-5">
                <p className="text-sm font-medium text-foreground">Choose a board first</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Only that board assignees will appear here.
                </p>
              </div>
            )}
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-blue-500/20 bg-blue-500/10 px-4 py-3">
            <CircleAlert className="mt-0.5 size-4 shrink-0 text-blue-500" />
            <p className="text-sm leading-5 text-blue-700 dark:text-blue-200">
              Every selected candidate will move to this board and receive the selected assignees.
            </p>
          </div>
        </div>

        <DialogFooter className="mt-0 border-t border-border bg-card px-6 pt-4 pb-6">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            className="bg-blue-500 text-white hover:bg-blue-500/90"
            onClick={onSubmit}
            disabled={loading || !selectedBoardId || selectedAssigneeIds.length === 0}
          >
            <ArrowRight className="size-4" />
            {loading
              ? 'Moving...'
              : `Move ${selectedCount === 1 ? 'candidate' : 'candidates'}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
