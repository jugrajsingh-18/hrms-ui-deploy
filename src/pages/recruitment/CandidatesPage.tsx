import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AxiosError } from 'axios'
import { ArrowRight, Check, Eye, FileText, Filter, History, MoreHorizontal, Pencil, Plus, Trash2, UserRound } from 'lucide-react'

import {
  useBoardAssignees,
  useCandidateBoards,
  CandidateStatus,
  CANDIDATE_STATUS_OPTIONS,
  CANDIDATE_SUB_STATUS_BY_STATUS,
  useCandidateJobOpenings,
  useCandidates,
  useMoveCandidatesToBoard,
  useCandidateUsers,
  useDeleteCandidate,
  CandidateSubStatus,
  type CandidateResponseDto,
  type ListCandidatesQuery,
} from '@/features/recruitment/candidates'
import { recruitmentRoutes } from '@/routes/paths'
import { CommonAuditHistory } from '@/shared/components/common/commonAuditHistory/CommonAuditHistory'
import { CommonFilter } from '@/shared/components/common/commonFilter/CommonFilter'
import type { CommonFilterField, CommonFilterValue, CommonFilterValues } from '@/shared/components/common/commonFilter/commonFilter.types'
import { CommonTable } from '@/shared/components/common/commonTable/CommonTable'
import type { CommonTableColumn, CommonTableSorting } from '@/shared/components/common/commonTable/commonTable.types'
import { Button } from '@/shared/components/ui/button'
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/popover'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { cn } from '@/shared/utils'
import {
  formatDate,
  formatExperience,
  getAuditActorName,
  getCandidateAppliedForLabel,
  getFileNameFromHeaders,
  getCandidateInitials,
  getResumeFileName,
  getStatusBadgeClassName,
  getUserDisplayName,
  getUserOptionColorClassName,
  normalizeResumeBlob,
  openBlobInNewTab,
} from '@/features/recruitment/candidates/utils/candidateUi'
import { candidatesApi } from '@/features/recruitment/candidates/api/candidates'
import { getApiErrorMessage } from '@/api/hrmsClient'
import { toastService } from '@/shared/services/toast.service'
import { CandidateSelectionBadge, MoveCandidatesToBoardDialog } from './CandidateManagementDialogs'

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const
const SEARCH_DEBOUNCE_MS = 500

type CandidateFilterValues = {
  name: string
  email: string
  candidateAppliedFor: string
  status: string
  subStatus: string
  assignedUserId: string
  day: string
  startDate: string
  endDate: string
}

const initialFilters: CandidateFilterValues = {
  name: '',
  email: '',
  candidateAppliedFor: '',
  status: CandidateStatus.TODO,
  subStatus: CandidateSubStatus.TODO,
  assignedUserId: '',
  day: '',
  startDate: '',
  endDate: '',
}

const clearedFilters: CandidateFilterValues = {
  ...initialFilters,
  status: '',
  subStatus: '',
}

const FILTER_PARAM_KEYS = Object.keys(initialFilters) as Array<keyof typeof initialFilters>
const PERSISTENT_FILTER_PARAM_KEYS = ['status', 'subStatus'] as const satisfies ReadonlyArray<
  keyof CandidateFilterValues
>

function parsePositiveInt(value: string | null, fallback: number) {
  const parsed = Number.parseInt(value || '', 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

function normalizeCandidateFilters(filters: CandidateFilterValues): CandidateFilterValues {
  const nextFilters = { ...filters }
  const status = nextFilters.status && CANDIDATE_STATUS_OPTIONS.includes(nextFilters.status as CandidateStatus)
    ? (nextFilters.status as CandidateStatus)
    : ''
  const allowedSubStatuses = status ? CANDIDATE_SUB_STATUS_BY_STATUS[status] ?? [] : []
  const subStatus = status && allowedSubStatuses.includes(nextFilters.subStatus as CandidateSubStatus)
    ? nextFilters.subStatus
    : ''

  nextFilters.status = status
  nextFilters.subStatus = subStatus

  return nextFilters
}

function readFiltersFromSearchParams(searchParams: URLSearchParams): CandidateFilterValues {
  const filters = FILTER_PARAM_KEYS.reduce(
    (accumulator, key) => {
      if (PERSISTENT_FILTER_PARAM_KEYS.includes(key as (typeof PERSISTENT_FILTER_PARAM_KEYS)[number])) {
        accumulator[key] = searchParams.has(key)
          ? (searchParams.get(key) ?? '')
          : initialFilters[key]
        return accumulator
      }

      accumulator[key] = searchParams.get(key) ?? initialFilters[key]
      return accumulator
    },
    { ...initialFilters } as CandidateFilterValues,
  )

  return normalizeCandidateFilters(filters)
}

type ActionMenuProps = {
  candidate: CandidateResponseDto
  onView: (candidate: CandidateResponseDto) => void
  onViewResume: (candidate: CandidateResponseDto) => void
  onEdit: (candidate: CandidateResponseDto) => void
  onDelete: (candidate: CandidateResponseDto) => void
}

function getDayRange(value: string) {
  if (!value) return {}

  const currentDate = new Date()
  const start = new Date(currentDate)
  const end = new Date(currentDate)
  start.setHours(0, 0, 0, 0)
  end.setHours(23, 59, 59, 999)

  if (value === 'yesterday') {
    start.setDate(start.getDate() - 1)
    end.setDate(end.getDate() - 1)
  }

  return {
    createdFrom: start.toISOString(),
    createdTo: end.toISOString(),
  }
}

function getDateRangeFilters(filters: typeof initialFilters) {
  if (filters.day) {
    return getDayRange(filters.day as string)
  }

  const startDate = typeof filters.startDate === 'string' ? filters.startDate.trim() : ''
  const endDate = typeof filters.endDate === 'string' ? filters.endDate.trim() : ''

  return {
    createdFrom: startDate ? new Date(`${startDate}T00:00:00.000`).toISOString() : undefined,
    createdTo: endDate ? new Date(`${endDate}T23:59:59.999`).toISOString() : undefined,
  }
}

function formatAssigneeInitials(name: string): string {
  return getCandidateInitials(name)
}

function TableSelectionCheckbox({
  checked,
  indeterminate = false,
}: {
  checked: boolean
  indeterminate?: boolean
}) {
  return (
    <span
      className={cn(
        'flex size-5 items-center justify-center rounded-md border transition-colors',
        checked || indeterminate
          ? 'border-blue-500 bg-blue-500 text-white shadow-sm shadow-blue-500/30'
          : 'border-border bg-background text-transparent',
      )}
      aria-hidden="true"
    >
      {indeterminate ? <span className="h-0.5 w-2.5 rounded-full bg-white" /> : <Check className="size-3.5" />}
    </span>
  )
}

const AssigneePopover = memo(function AssigneePopover({ assignees }: { assignees: CandidateResponseDto['assignees'] }) {
  const [isOpen, setIsOpen] = useState(false)

  if (assignees.length === 0) {
    return <span className="text-sm text-muted-foreground">-</span>
  }

  const visibleAssignees = assignees.slice(0, 2)
  const remainingAssigneeCount = Math.max(assignees.length - 2, 0)

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        render={
          <button
            type="button"
            className="flex cursor-pointer items-center"
            onMouseEnter={() => setIsOpen(true)}
            onMouseLeave={() => setIsOpen(false)}
            onFocus={() => setIsOpen(true)}
            onBlur={() => setIsOpen(false)}
          />
        }
      >
        <div className="flex items-center">
          {visibleAssignees.map((assignee, index) => (
            <span
              key={assignee.id}
              className={cn(
                'flex size-8 items-center justify-center rounded-full text-xs font-semibold ring-2 ring-card',
                getUserOptionColorClassName(assignee.id),
                index > 0 && '-ml-2',
              )}
            >
              {formatAssigneeInitials(assignee.name || assignee.id)}
            </span>
          ))}
          {remainingAssigneeCount > 0 ? (
            <span className="-ml-2 flex size-8 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-700 ring-2 ring-card dark:bg-slate-700 dark:text-slate-100">
              +{remainingAssigneeCount}
            </span>
          ) : null}
        </div>
      </PopoverTrigger>
      {isOpen ? (
        <PopoverContent align="center" sideOffset={10} className="w-48 p-2" onMouseEnter={() => setIsOpen(true)} onMouseLeave={() => setIsOpen(false)}>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-foreground">Assignees</p>
            {assignees.map((assignee) => (
              <div key={assignee.id} className="flex items-center gap-2">
                <span className={cn('flex size-7 items-center justify-center rounded-full text-[11px] font-semibold', getUserOptionColorClassName(assignee.id))}>
                  {formatAssigneeInitials(assignee.name || assignee.id)}
                </span>
                <span className="text-sm text-foreground">{assignee.name || assignee.id}</span>
              </div>
            ))}
          </div>
        </PopoverContent>
      ) : null}
    </Popover>
  )
})

const ActionMenu = memo(function ActionMenu({
  candidate,
  onView,
  onViewResume,
  onEdit,
  onDelete,
}: ActionMenuProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            size="icon-sm"
            className={cn('bg-background text-foreground hover:bg-muted', isOpen && 'border-ring ring-2 ring-ring/20')}
          />
        }
      >
        <MoreHorizontal className="size-4" />
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="w-48 gap-0 overflow-visible p-1">
        <button type="button" onClick={() => onEdit(candidate)} className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm hover:bg-muted">
          <Pencil className="size-4" />
          Edit Candidate
        </button>
        <button type="button" onClick={() => onView(candidate)} className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm hover:bg-muted">
          <Eye className="size-4" />
          View Candidate
        </button>
        <button type="button" onClick={() => onViewResume(candidate)} className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm hover:bg-muted">
          <FileText className="size-4" />
          View Resume
        </button>
        <div className="group/history relative">
          <button type="button" className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm hover:bg-muted group-hover/history:bg-muted">
            <History className="size-4" />
            History
          </button>
          <div className="pointer-events-none absolute right-full top-0 z-50 mr-2 hidden group-hover/history:pointer-events-auto group-hover/history:block group-focus-within/history:pointer-events-auto group-focus-within/history:block">
            <CommonAuditHistory
              createdBy={getAuditActorName(candidate.createdByName, candidate.createdBy)}
              createdAt={formatDate(candidate.createdAt)}
              updatedBy={getAuditActorName(candidate.updatedByName, candidate.updatedBy)}
              updatedAt={formatDate(candidate.updatedAt)}
            />
          </div>
        </div>
        <div className="my-1 border-t border-border" />
        <button type="button" onClick={() => onDelete(candidate)} className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-rose-300 hover:bg-rose-500/10">
          <Trash2 className="size-4" />
          Delete
        </button>
      </PopoverContent>
    </Popover>
  )
})

export function CandidatesPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const [filtersCollapsed, setFiltersCollapsed] = useState(() => searchParams.get('filters') !== 'open')
  const [filters, setFilters] = useState(() => readFiltersFromSearchParams(searchParams))
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZE_OPTIONS)[number]>(
    () => {
      const parsedPageSize = parsePositiveInt(searchParams.get('pageSize'), PAGE_SIZE_OPTIONS[0])
      return (PAGE_SIZE_OPTIONS.find((option) => option === parsedPageSize) ?? PAGE_SIZE_OPTIONS[0]) as (typeof PAGE_SIZE_OPTIONS)[number]
    },
  )
  const [page, setPage] = useState(() => parsePositiveInt(searchParams.get('page'), 1))
  const [sorting, setSorting] = useState<CommonTableSorting | null>(() => {
    const columnId = searchParams.get('sortColumn')
    const direction = searchParams.get('sortDirection')

    if (!columnId || (direction !== 'asc' && direction !== 'desc')) {
      return null
    }

    return { columnId, direction }
  })
  const [candidateToDelete, setCandidateToDelete] = useState<CandidateResponseDto | null>(null)
  const [selectedCandidateIds, setSelectedCandidateIds] = useState<string[]>([])
  const [moveDialogOpen, setMoveDialogOpen] = useState(false)
  const [selectedBoardId, setSelectedBoardId] = useState('')
  const [selectedBoardAssigneeIds, setSelectedBoardAssigneeIds] = useState<string[]>([])

  const { data: jobOpenings } = useCandidateJobOpenings()
  const { data: users = [] } = useCandidateUsers()
  const { data: boards } = useCandidateBoards()
  const { data: boardAssignees, isLoading: boardAssigneesLoading } = useBoardAssignees(selectedBoardId || undefined)
  const deleteCandidate = useDeleteCandidate()
  const moveCandidatesToBoard = useMoveCandidatesToBoard()
  const preservedListingSearch = location.search
  const hasInitializedDebouncedSearch = useRef(false)

  useEffect(() => {
    const nextSearchParams = new URLSearchParams()

    FILTER_PARAM_KEYS.forEach((key) => {
      const value = filters[key]

      if (PERSISTENT_FILTER_PARAM_KEYS.includes(key as (typeof PERSISTENT_FILTER_PARAM_KEYS)[number])) {
        nextSearchParams.set(key, typeof value === 'string' ? value : '')
        return
      }

      if (typeof value === 'string' && value) {
        nextSearchParams.set(key, value)
      }
    })

    if (!filtersCollapsed) {
      nextSearchParams.set('filters', 'open')
    }

    if (page !== 1) {
      nextSearchParams.set('page', String(page))
    }

    if (pageSize !== PAGE_SIZE_OPTIONS[0]) {
      nextSearchParams.set('pageSize', String(pageSize))
    }

    if (sorting) {
      nextSearchParams.set('sortColumn', sorting.columnId)
      nextSearchParams.set('sortDirection', sorting.direction)
    }

    const nextSearch = nextSearchParams.toString()
    const currentSearch = searchParams.toString()

    if (nextSearch !== currentSearch) {
      setSearchParams(nextSearchParams, { replace: true })
    }
  }, [filters, filtersCollapsed, page, pageSize, searchParams, setSearchParams, sorting])

  const searchFilters = useMemo(
    () => ({
      name: typeof filters.name === 'string' ? filters.name.trim() : '',
      email: typeof filters.email === 'string' ? filters.email.trim() : '',
    }),
    [filters.email, filters.name],
  )

  const debouncedSearchFilters = useDebouncedValue(
    searchFilters,
    SEARCH_DEBOUNCE_MS,
    () => {
      if (!hasInitializedDebouncedSearch.current) {
        hasInitializedDebouncedSearch.current = true
        return
      }

      setPage(1)
    },
  )

  const subStatusOptions = useMemo(() => {
    const status = typeof filters.status === 'string' ? (filters.status as CandidateStatus) : ''
    if (!status) {
      return [{ label: 'All sub statuses', value: '' }]
    }

    return [
      { label: 'All sub statuses', value: '' },
      ...(CANDIDATE_SUB_STATUS_BY_STATUS[status] ?? []).map((subStatus) => ({
        label: subStatus,
        value: subStatus,
      })),
    ]
  }, [filters.status])

  const candidateFilterFields = useMemo<CommonFilterField[]>(
    () => [
      {
        key: 'name',
        label: 'Candidate Name',
        type: 'search',
        placeholder: 'Search by candidate name',
      },
      {
        key: 'email',
        label: 'Email',
        type: 'search',
        placeholder: 'Search by email',
      },
      {
        key: 'candidateAppliedFor',
        label: 'Applied For',
        type: 'select',
        options: [
          { label: 'All job openings', value: '' },
          ...(jobOpenings?.items ?? []).map((opening) => ({
            label: opening.name,
            value: opening.id,
          })),
        ],
      },
      {
        key: 'status',
        label: 'Status',
        type: 'select',
        options: [
          { label: 'All statuses', value: '' },
          ...CANDIDATE_STATUS_OPTIONS.map((status) => ({ label: status, value: status })),
        ],
      },
      {
        key: 'subStatus',
        label: 'Sub Status',
        type: 'select',
        options: subStatusOptions,
      },
      {
        key: 'assignedUserId',
        label: 'Assignee',
        type: 'select',
        options: [
          { label: 'All assignees', value: '' },
          ...users.map((user) => ({ label: getUserDisplayName(user), value: user.id })),
        ],
      },
      {
        key: 'day',
        label: 'Day',
        type: 'select',
        options: [
          { label: 'All days', value: '' },
          { label: 'Today', value: 'today' },
          { label: 'Yesterday', value: 'yesterday' },
        ],
      },
      {
        key: 'startDate',
        label: 'Start Date',
        type: 'date',
      },
      {
        key: 'endDate',
        label: 'End Date',
        type: 'date',
      },
    ],
    [jobOpenings?.items, subStatusOptions, users],
  )

  const candidateQuery = useMemo<ListCandidatesQuery>(() => {
    const search = [debouncedSearchFilters.name, debouncedSearchFilters.email].filter(Boolean).join(' ').trim()
    const sortByMap: Record<string, ListCandidatesQuery['sortBy']> = {
      name: 'name',
      contact: 'email',
      appliedFor: 'name',
      experience: 'experience',
      status: 'status',
      createdAt: 'createdAt',
    }
    const dateRange = getDateRangeFilters(filters)
    const status = typeof filters.status === 'string' && filters.status ? (filters.status as CandidateStatus) : undefined

    return {
      page,
      limit: pageSize,
      search: search || undefined,
      candidateAppliedFor:
        typeof filters.candidateAppliedFor === 'string' && filters.candidateAppliedFor
          ? filters.candidateAppliedFor
          : undefined,
      status,
      subStatus:
        typeof filters.subStatus === 'string' && filters.subStatus
          ? (filters.subStatus as CandidateSubStatus)
          : undefined,
      assignedUserId:
        typeof filters.assignedUserId === 'string' && filters.assignedUserId
          ? filters.assignedUserId
          : undefined,
      createdFrom: dateRange.createdFrom,
      createdTo: dateRange.createdTo,
      sortBy: sorting ? sortByMap[sorting.columnId] : 'createdAt',
      sortOrder: sorting?.direction === 'asc' ? 'ASC' : 'DESC',
    }
  }, [debouncedSearchFilters.email, debouncedSearchFilters.name, filters, page, pageSize, sorting])

  const { data: paginatedCandidates, isLoading, error } = useCandidates(candidateQuery)

  useEffect(() => {
    const status = typeof filters.status === 'string' ? filters.status : ''
    const subStatus = typeof filters.subStatus === 'string' ? filters.subStatus : ''
    if (!status) return

    const normalizedFilters = normalizeCandidateFilters(filters)
    if (normalizedFilters.status !== filters.status || normalizedFilters.subStatus !== subStatus) {
      setFilters(normalizedFilters)
    }
  }, [filters])

  useEffect(() => {
    const totalPages = Math.max(1, paginatedCandidates?.totalPages ?? 1)
    if (page > totalPages) {
      setPage(totalPages)
    }
  }, [page, paginatedCandidates?.totalPages])

  useEffect(() => {
    if (!error) return
    toastService.error(getApiErrorMessage(error, 'Unable to load candidates'))
  }, [error])

  const totalItems = paginatedCandidates?.total ?? 0
  const candidateCountForBoard = paginatedCandidates?.candidateCountForBoard
  const totalPages = Math.max(1, paginatedCandidates?.totalPages ?? 1)
  const currentPage = Math.min(page, totalPages)
  const startIndex = (currentPage - 1) * pageSize
  const endIndex = Math.min(startIndex + (paginatedCandidates?.items.length ?? 0), totalItems)
  const candidates = paginatedCandidates?.items ?? []
  const visibleCandidateIds = useMemo(() => candidates.map((candidate) => candidate.id), [candidates])
  const allVisibleSelected =
    visibleCandidateIds.length > 0 &&
    visibleCandidateIds.every((candidateId) => selectedCandidateIds.includes(candidateId))
  const someVisibleSelected =
    visibleCandidateIds.some((candidateId) => selectedCandidateIds.includes(candidateId)) &&
    !allVisibleSelected
  const selectedCount = selectedCandidateIds.length
  const boardOptions = useMemo(
    () =>
      (boards?.items ?? []).map((board) => ({
        id: board.id,
        name: board.name,
      })),
    [boards?.items],
  )
  const boardAssigneeOptions = useMemo(
    () =>
      (boardAssignees?.items ?? []).map((assignee) => ({
        id: assignee.userId,
        name: assignee.userName,
      })),
    [boardAssignees?.items],
  )

  const handleFilterChange = useCallback((key: string, _value: CommonFilterValue, updatedFilters: CommonFilterValues) => {
    setFilters(updatedFilters as typeof initialFilters)
    if (key !== 'name' && key !== 'email') {
      setPage(1)
    }
  }, [])

  const handleClearFilters = useCallback(() => {
    setFilters(clearedFilters)
    setPage(1)
  }, [])

  const handleSortingChange = useCallback((nextSorting: CommonTableSorting | null) => {
    setSorting(nextSorting)
    setPage(1)
  }, [])

  const handleToggleCandidateSelection = useCallback((candidateId: string) => {
    setSelectedCandidateIds((currentSelectedIds) =>
      currentSelectedIds.includes(candidateId)
        ? currentSelectedIds.filter((id) => id !== candidateId)
        : [...currentSelectedIds, candidateId],
    )
  }, [])

  const handleToggleSelectAllVisible = useCallback(() => {
    setSelectedCandidateIds((currentSelectedIds) => {
      if (visibleCandidateIds.length === 0) {
        return currentSelectedIds
      }

      const allCurrentPageSelected = visibleCandidateIds.every((candidateId) =>
        currentSelectedIds.includes(candidateId),
      )

      if (allCurrentPageSelected) {
        return currentSelectedIds.filter((candidateId) => !visibleCandidateIds.includes(candidateId))
      }

      return [...new Set([...currentSelectedIds, ...visibleCandidateIds])]
    })
  }, [visibleCandidateIds])

  const handleClearSelection = useCallback(() => {
    setSelectedCandidateIds([])
  }, [])

  const handleOpenMoveDialog = useCallback(() => {
    if (selectedCandidateIds.length === 0) {
      toastService.info('Select at least one candidate to move.')
      return
    }

    const selectedCandidates = candidates.filter((candidate) =>
      selectedCandidateIds.includes(candidate.id),
    )
    const selectedCandidate =
      selectedCandidates.length === 1 ? selectedCandidates[0] : undefined
    const prefilledBoardId = selectedCandidate?.boards?.[0]?.id ?? ''
    const prefilledAssigneeIds =
      selectedCandidate?.assignees.map((assignee) => assignee.id) ?? []

    setSelectedBoardId(prefilledBoardId)
    setSelectedBoardAssigneeIds(prefilledAssigneeIds)
    setMoveDialogOpen(true)
  }, [candidates, selectedCandidateIds])

  const handleBoardChange = useCallback((boardId: string) => {
    setSelectedBoardId(boardId)
    setSelectedBoardAssigneeIds([])
  }, [])

  const setPageSafely = useCallback(
    (nextPage: number) => {
      setPage(() => Math.min(Math.max(nextPage, 1), totalPages))
    },
    [totalPages],
  )

  const handleViewCandidate = useCallback(
    (candidate: CandidateResponseDto) => {
      navigate(`${recruitmentRoutes.candidateDetail.replace(':id', candidate.id)}${preservedListingSearch}`)
    },
    [navigate, preservedListingSearch],
  )

  const handleEditCandidate = useCallback(
    (candidate: CandidateResponseDto) => {
      navigate(`${recruitmentRoutes.candidateEdit.replace(':id', candidate.id)}${preservedListingSearch}`)
    },
    [navigate, preservedListingSearch],
  )

  const handleViewResume = useCallback(async (candidate: CandidateResponseDto) => {
    if (!candidate.filePath) {
      toastService.info('Resume is unavailable for this candidate.')
      return
    }

    try {
      const response = await candidatesApi.getResume(candidate.id)
      const contentTypeHeader = response.headers['content-type'] || response.headers['Content-Type']
      const fileName = getFileNameFromHeaders(
        response.headers,
        getResumeFileName({ filePath: candidate.filePath, name: candidate.name }),
      )
      const resumeBlob = await normalizeResumeBlob(
        response.data,
        fileName,
        typeof contentTypeHeader === 'string' ? contentTypeHeader : undefined,
      )
      const opened = openBlobInNewTab(resumeBlob, fileName)
      if (!opened) {
        toastService.error('Unable to open resume in a new tab. Please allow pop-ups and try again.')
        return
      }
      toastService.success(`Opened ${fileName} in a new tab`)
    } catch (resumeError) {
      toastService.error(getApiErrorMessage(resumeError, 'Unable to retrieve candidate resume'))
    }
  }, [])

  const handleConfirmDelete = useCallback(async () => {
    if (!candidateToDelete) return
    await deleteCandidate.mutateAsync(candidateToDelete.id)
    setCandidateToDelete(null)
  }, [candidateToDelete, deleteCandidate])

  const handleMoveCandidates = useCallback(async () => {
    if (!selectedBoardId) {
      toastService.error('Please select a board')
      return
    }

    if (selectedBoardAssigneeIds.length === 0) {
      toastService.error('Please select at least one assignee')
      return
    }

    if (selectedCandidateIds.length === 0) {
      toastService.error('Please select at least one candidate')
      return
    }

    await moveCandidatesToBoard.mutateAsync({
      candidateIds: selectedCandidateIds,
      boardId: selectedBoardId,
      userIds: selectedBoardAssigneeIds,
      candidates: candidates
        .filter((candidate) => selectedCandidateIds.includes(candidate.id))
        .map((candidate) => ({
          id: candidate.id,
          status: candidate.status,
          subStatus: candidate.subStatus,
        })),
    })

    setMoveDialogOpen(false)
    setSelectedBoardId('')
    setSelectedBoardAssigneeIds([])
    setSelectedCandidateIds([])
  }, [
    moveCandidatesToBoard,
    selectedBoardAssigneeIds,
    selectedBoardId,
    selectedCandidateIds,
  ])

  const columns = useMemo<CommonTableColumn<CandidateResponseDto>[]>(
    () => [
      {
        id: 'select',
        header: (
          <label className="flex cursor-pointer items-center justify-center">
            <input
              type="checkbox"
              checked={allVisibleSelected}
              ref={(input) => {
                if (input) {
                  input.indeterminate = someVisibleSelected
                }
              }}
              onChange={handleToggleSelectAllVisible}
              aria-label="Select all visible candidates"
              className="sr-only"
            />
            <TableSelectionCheckbox
              checked={allVisibleSelected}
              indeterminate={someVisibleSelected}
            />
          </label>
        ),
        className: 'w-[4%]',
        cellClassName: 'align-middle',
        render: (candidate) => (
          <label className="flex cursor-pointer items-center justify-center">
            <input
              type="checkbox"
              checked={selectedCandidateIds.includes(candidate.id)}
              onChange={() => handleToggleCandidateSelection(candidate.id)}
              aria-label={`Select ${candidate.name}`}
              className="sr-only"
            />
            <TableSelectionCheckbox checked={selectedCandidateIds.includes(candidate.id)} />
          </label>
        ),
      },
      {
        id: 'name',
        header: 'CANDIDATE NAME',
        className: 'w-[18%]',
        sortable: true,
        render: (candidate) => <p className="truncate text-sm font-semibold leading-6 text-foreground">{candidate.name}</p>,
      },
      {
        id: 'contact',
        header: 'CONTACT',
        className: 'w-[22%]',
        sortable: true,
        render: (candidate) => (
          <div className="space-y-1.5">
            <p className="truncate text-sm font-medium leading-5 text-foreground">{candidate.email}</p>
            <p className="text-xs leading-5 text-muted-foreground">{candidate.contact || '-'}</p>
          </div>
        ),
      },
      {
        id: 'appliedFor',
        header: 'APPLIED FOR',
        className: 'w-[20%]',
        render: (candidate) => <p className="truncate text-sm font-semibold leading-6 text-foreground">{getCandidateAppliedForLabel(candidate)}</p>,
      },
      {
        id: 'experience',
        header: 'EXPERIENCE',
        className: 'w-[10%]',
        sortable: true,
        render: (candidate) => <p className="text-sm leading-6 text-foreground">{formatExperience(candidate.experience)}</p>,
      },
      {
        id: 'status',
        header: 'STATUS',
        className: 'w-[14%]',
        sortable: true,
        render: (candidate) => (
          <div className="space-y-2">
            <span className={cn('inline-flex rounded-full px-2.5 py-1 text-xs font-semibold', getStatusBadgeClassName(candidate.status))}>
              {candidate.status || '-'}
            </span>
            <p className="truncate text-xs leading-5 text-muted-foreground">{candidate.subStatus || '-'}</p>
          </div>
        ),
      },
      {
        id: 'assignees',
        header: 'ASSIGNEE',
        className: 'w-[10%]',
        render: (candidate) => <AssigneePopover assignees={candidate.assignees} />,
      },
      {
        id: 'actions',
        header: 'ACTIONS',
        className: 'w-[6%]',
        headerClassName: 'text-right',
        cellClassName: 'relative text-right',
        render: (candidate) => (
          <ActionMenu
            candidate={candidate}
            onView={handleViewCandidate}
            onViewResume={handleViewResume}
            onEdit={handleEditCandidate}
            onDelete={setCandidateToDelete}
          />
        ),
      },
    ],
    [
      allVisibleSelected,
      handleEditCandidate,
      handleToggleCandidateSelection,
      handleToggleSelectAllVisible,
      handleViewCandidate,
      handleViewResume,
      selectedCandidateIds,
      someVisibleSelected,
    ],
  )

  const emptyDescription =
    error instanceof AxiosError && error.response?.status === 403
      ? 'You do not have permission to view candidates.'
      : 'Try adjusting the current filters or add a new candidate.'

  return (
    <div className="min-w-0 max-w-full space-y-5 overflow-x-hidden">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
            <span>Recruitment</span>
            <span>/</span>
            <span className="font-medium text-foreground">Candidates</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            Candidates <span className="text-blue-500 dark:text-blue-300">Listing</span>
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>{candidateCountForBoard !== undefined ? `Candidates for board: ${candidateCountForBoard}` : `Total candidates: ${totalItems}`}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {selectedCount > 0 ? (
            <>
              <CandidateSelectionBadge count={selectedCount} />
              <Button variant="outline" onClick={handleOpenMoveDialog}>
                <ArrowRight className="size-4" />
                Move To Board
              </Button>
              <Button variant="outline" onClick={handleClearSelection}>
                Clear selection
              </Button>
            </>
          ) : null}
          <Button variant="outline" onClick={() => setFiltersCollapsed((current) => !current)}>
            <Filter className="size-4" />
            Filters
          </Button>
          <Button className="bg-blue-500 text-white hover:bg-blue-500/90" onClick={() => navigate(`${recruitmentRoutes.candidateCreate}${preservedListingSearch}`)}>
            <Plus className="size-4" />
            Add Candidate
          </Button>
        </div>
      </div>

      {!filtersCollapsed ? (
        <CommonFilter
          fields={candidateFilterFields}
          values={filters}
          title="Candidate Filters"
          description="Filter candidates using the HRMS backend query contract."
          showHeaderClearButton
          onChange={handleFilterChange}
          onClear={handleClearFilters}
        />
      ) : null}

      <CommonTable
        columns={columns}
        data={candidates}
        getRowKey={(candidate, index) => `${candidate.id}-${index}`}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        loading={isLoading}
        loadingMessage="Loading candidates..."
        minWidthClassName="min-w-[1180px]"
        emptyIcon={<UserRound className="size-5" />}
        emptyTitle="No candidates found"
        emptyDescription={emptyDescription}
        pagination={{
          currentPage,
          pageSize,
          pageSizeOptions: PAGE_SIZE_OPTIONS,
          totalItems,
          totalPages,
          startItem: totalItems === 0 ? 0 : startIndex + 1,
          endItem: endIndex,
          onPageChange: setPageSafely,
          onPageSizeChange: (nextPageSize) => {
            setPageSize(nextPageSize as (typeof PAGE_SIZE_OPTIONS)[number])
            setPage(1)
          },
        }}
      />

      <ConfirmDialog
        open={Boolean(candidateToDelete)}
        title="Delete Candidate"
        message={
          candidateToDelete ? (
            <>
              Are you sure you want to delete{' '}
              <span className="break-all font-semibold text-foreground">
                &quot;{candidateToDelete.name}&quot;
              </span>
              ? This action cannot be undone.
            </>
          ) : null
        }
        confirmLabel="Delete"
        variant="destructive"
        loading={deleteCandidate.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => setCandidateToDelete(null)}
      />

      <MoveCandidatesToBoardDialog
        open={moveDialogOpen}
        selectedCount={selectedCount}
        boards={boardOptions}
        selectedBoardId={selectedBoardId}
        availableAssignees={boardAssigneeOptions}
        selectedAssigneeIds={selectedBoardAssigneeIds}
        loading={moveCandidatesToBoard.isPending}
        assigneesLoading={boardAssigneesLoading}
        onSelectedBoardIdChange={handleBoardChange}
        onSelectedAssigneeIdsChange={setSelectedBoardAssigneeIds}
        onClose={() => setMoveDialogOpen(false)}
        onSubmit={handleMoveCandidates}
      />
    </div>
  )
}
