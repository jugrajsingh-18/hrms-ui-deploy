import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import { Briefcase, Filter, HistoryIcon, MoreHorizontal, Pencil, Plus, Trash2, ToggleLeftIcon} from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/popover'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog'
import { cn } from '@/shared/utils'

import { JobOpeningStats } from '@/features/jobOpeningsManagement/components/JobOpeningStats'
import { CommonFilter } from '@/shared/components/common/commonFilter/CommonFilter'
import { CommonFilterField, CommonFilterValue, CommonFilterValues } from '@/shared/components/common/commonFilter/commonFilter.types'
import { JobOpeningFormValues } from '@/features/jobOpeningsManagement/schemas/jobOpeningForm.schema'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { JobOpeningType } from '@/features/jobOpeningsManagement/types'
import { useJobOpenings } from '@/features/jobOpeningsManagement/hooks/useJobOpeningQueries'
import { useRecruitmentBoards } from '@/features/recruitmentBoards/hooks/useRecruitmentBoardQueries'


// eslint-disable-next-line @typescript-eslint/no-unused-vars
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const
import { JobOpeningForm, JobOpeningResponseDto, ListJobOpeningsQuery } from '@/features/jobOpeningsManagement'
import { formatAuditTimestamp } from '@/shared/components/common/commonAuditHistory/commonAuditHistory.utils'
import { CommonAuditHistory } from '@/shared/components/common/commonAuditHistory/CommonAuditHistory'
import { CommonTableColumn, CommonTableSorting } from '@/shared/components/common/commonTable/commonTable.types'
import { TruncatedText } from '@/shared/components/common/truncatedText/TruncatedText'
import { CommonTable } from '@/shared/components/common/commonTable/CommonTable'
import { useCreateJobOpening, useDeleteJobOpening, useUpdateJobOpening } from '@/features/jobOpeningsManagement/hooks/useJobOpeningMutations'
const SEARCH_DEBOUNCE_MS = 500
const NOT_UPDATED_ACTOR_LABEL = 'Not updated yet'
const NOT_UPDATED_TIME_LABEL = 'N/A'

const jobOpeningFilterFields: CommonFilterField[] = [
  {
    key: 'search',
    label: 'Search',
    type: 'search',
    placeholder: 'Search name',
    colSpan: 2,
  },
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    options: [
      { label: 'All jobs', value: '' },
      { label: 'Open', value: 'true' },
      { label: 'Closed', value: 'false' },
    ],
  },
]

const initialFilters = {
  search: '',
  status: '',
} satisfies CommonFilterValues

const sortableColumnMap: Record<string, ListJobOpeningsQuery['sortBy']> = {
  name: 'name',
  isOpen: 'isOpen',
}

const toJobOpeningFormValues = (jobOpening: JobOpeningType): JobOpeningFormValues => ({
  name: jobOpening.name,
  description: jobOpening.description,
  isOpen: jobOpening.isOpen,
})

const hasJobOpeningBeenUpdated = (dto: JobOpeningResponseDto): boolean =>
  Boolean(dto.updatedBy || dto.updatedByName)

const resolveCreatedByName = (
  actorName: string | undefined,
  actorId: string | undefined,
): string => actorName || actorId || 'Unknown'

const toJobOpening = (dto: JobOpeningResponseDto): JobOpeningType => {
  const wasUpdated = hasJobOpeningBeenUpdated(dto)

  return {
    id: dto.id,
    name: dto.name,
    description: dto.description,
    isOpen: dto.isOpen ? true : false,
    createdAt: formatAuditTimestamp(new Date(dto.createdAt)),
    createdBy: resolveCreatedByName(dto.createdByName, dto.createdBy),
    updatedAt: wasUpdated && dto.updatedAt
      ? formatAuditTimestamp(new Date(dto.updatedAt))
      : NOT_UPDATED_TIME_LABEL,
    updatedBy: wasUpdated
      ? resolveCreatedByName(dto.updatedByName, dto.updatedBy)
      : NOT_UPDATED_ACTOR_LABEL,
  }
}

// actions
type ActionMenuProps = {
  jobOpening: JobOpeningType
  onToggleStatus: (jobOpening: JobOpeningType) => void
  onEdit: (jobOpening: JobOpeningType) => void
  onDelete: (jobOpening: JobOpeningType) => void
}

const ActionMenu = memo(function ActionMenu({
  jobOpening,
  onEdit,
  onDelete,
  onToggleStatus,
}: ActionMenuProps) {
  const [isOpen, setIsOpen] = useState(false)

  const handleEdit = useCallback(() => {
    setIsOpen(false)
    onEdit(jobOpening)
  }, [jobOpening, onEdit])

  const handleDelete = useCallback(() => {
    setIsOpen(false)
    onDelete(jobOpening)
  }, [jobOpening, onDelete])

  const handleToggleStatus = useCallback(() => {
    setIsOpen(false)
    onToggleStatus(jobOpening)
  }, [jobOpening, onToggleStatus])

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            className={cn(
              'size-8 p-0 bg-background text-foreground hover:bg-muted',
              isOpen && 'border-ring ring-2 ring-ring/20',
            )}
          >
            <MoreHorizontal className="size-4" />
          </Button>
        }
      >
        <MoreHorizontal className="size-4" />
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="w-52 gap-0 overflow-visible p-1">
        <button
          type="button"
          onClick={handleToggleStatus}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm hover:bg-muted"
        >
          <ToggleLeftIcon className="size-4" />
          Change Job Status
        </button>
        <button
          type="button"
          onClick={handleEdit}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm hover:bg-muted"
        >
          <Pencil className="size-4" />
          Edit Job Opening
        </button>
        <div className="group/history relative">
          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm hover:bg-muted group-hover/history:bg-muted"
          >
            <HistoryIcon className="size-4" />
            History
          </button>
          <div className="pointer-events-none absolute right-full top-0 z-50 mr-2 hidden group-hover/history:pointer-events-auto group-hover/history:block group-focus-within/history:pointer-events-auto group-focus-within/history:block">
            <CommonAuditHistory
              createdBy={jobOpening.createdBy}
              createdAt={jobOpening.createdAt}
              updatedBy={jobOpening.updatedBy}
              updatedAt={jobOpening.updatedAt}
            />
          </div>
        </div>
        <div className="my-1 border-t border-border" />
        <button
          type="button"
          onClick={handleDelete}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-rose-300 hover:bg-rose-500/10"
        >
          <Trash2 className="size-4" />
          Delete
        </button>
      </PopoverContent>
    </Popover>
  )
})

export function JobOpening() {
  const [filters, setFilters] = useState(initialFilters)
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZE_OPTIONS)[number]>(10)
  const [page, setPage] = useState(1)
  const [sorting, setSorting] = useState<CommonTableSorting | null>(null)
  
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [editingJobOpening, setEditingJobOpening] = useState<JobOpeningType | null>(null)
  const [jobToDelete, setJobToDelete] = useState<JobOpeningType | null>(null)

  const searchFilter = typeof filters.search === 'string' ? filters.search.trim() : ''
  const debouncedSearchFilter = useDebouncedValue(searchFilter, SEARCH_DEBOUNCE_MS, () => {
    setPage(1)
  })

  // 1. Fetch Global Stats independently using React Query hooks
  const { data: openStatsData, isLoading: loadingOpenStats } = useJobOpenings({ page: 1, limit: 1, isOpen: true })
  const { data: closedStatsData, isLoading: loadingClosedStats } = useJobOpenings({ page: 1, limit: 1, isOpen: false })
  const { data: boardsStatsData, isLoading: loadingBoardsStats } = useRecruitmentBoards({ page: 1, limit: 1 })

  const globalStats = useMemo(() => {
    const openCount = openStatsData?.total ?? 0
    const closedCount = closedStatsData?.total ?? 0
    return {
      total: openCount + closedCount,
      open: openCount,
      closed: closedCount,
      hiringBoards: boardsStatsData?.total ?? 0,
    }
  }, [openStatsData?.total, closedStatsData?.total, boardsStatsData?.total])
  
  const loadingStats = loadingOpenStats || loadingClosedStats || loadingBoardsStats

  // 2. Build Query for Main Table
  const jobOpeningQuery = useMemo<ListJobOpeningsQuery>(() => {
    const isOpenValue = filters.status === 'true' ? true : filters.status === 'false' ? false : undefined
    const sortBy = sorting ? sortableColumnMap[sorting.columnId] : undefined

    return {
      page,
      limit: pageSize,
      search: debouncedSearchFilter || undefined,
      isOpen: isOpenValue,
      sortBy,
      sortOrder: sortBy ? sorting?.direction : undefined,
    }
  }, [debouncedSearchFilter, filters.status, page, pageSize, sorting])

  // 3. Fetch Main Table Data
  const { data: paginatedData, isLoading: loadingJobOpenings } = useJobOpenings(jobOpeningQuery)

  const totalItems = paginatedData?.total ?? 0
  const totalPages = Math.max(1, paginatedData?.totalPages ?? 1)

  const jobOpenings = useMemo(
    () => (paginatedData?.items ?? paginatedData?.items ?? []).map(toJobOpening),
    [paginatedData],
  )

  // Align Pagination Safety Check
  useEffect(() => {
    if (totalPages > 0 && page > totalPages) {
      setPage(totalPages)
    }
  }, [page, totalPages])

  // React Query Mutations
  const createMutation = useCreateJobOpening()
  const updateMutation = useUpdateJobOpening()
  const deleteMutation = useDeleteJobOpening()

  const savingJobOpening = createMutation.isPending || updateMutation.isPending
  const deletingJobOpening = deleteMutation.isPending

  const openNewForm = useCallback(() => {
    setEditingJobOpening(null) 
    setFormOpen(true)
  }, [])

  const handleOpenChange = useCallback((open: boolean) => {
    setFormOpen(open)
    if (!open) {
      setEditingJobOpening(null) 
    }
  }, [])

  // Filters
  const handleFilterChange = useCallback(
    (key: string, _value: CommonFilterValue, updatedFilters: CommonFilterValues) => {
      setFilters(updatedFilters as typeof initialFilters)
      if (key !== 'search') {
        setPage(1)
      }
    },
    [],
  )

  const clearFilters = useCallback(() => {
    setFilters(initialFilters)
  }, [])

  const editingFormValues = useMemo(
    () => (editingJobOpening ? toJobOpeningFormValues(editingJobOpening) : undefined),
    [editingJobOpening],
  )

  const openEditForm = useCallback((job: JobOpeningType) => {
    setEditingJobOpening(job)
    setFormOpen(true)
  }, [])

  const handleDeleteJob = useCallback((job: JobOpeningType) => {
    setJobToDelete(job)
  }, [])

  // Status Toggle
  const handleToggleStatus = useCallback((job: JobOpeningType) => {
    updateMutation.mutate({ 
      id: job.id, 
      data: { isOpen: !job.isOpen } 
    })
  }, [updateMutation])

  const handlePageSizeChange = useCallback((newSize: number) => {
    setPageSize(newSize as typeof PAGE_SIZE_OPTIONS[number])
    setPage(1) 
  }, [])

  // Create / Update
  const saveJobOpening = useCallback((values: JobOpeningFormValues) => {
    const payload = {
      name: values.name.trim(),
      description: values.description.trim(),
      isOpen: values.isOpen,
    }

    if (editingJobOpening) {
      updateMutation.mutate({ id: editingJobOpening.id, data: payload }, {
        onSuccess: () => handleOpenChange(false)
      })
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => {
          setPage(1)
          handleOpenChange(false)
        }
      })
    }
  }, [editingJobOpening, updateMutation, createMutation, handleOpenChange])

  // Delete
  const confirmDelete = useCallback(() => {
    if (!jobToDelete) return

    deleteMutation.mutate(jobToDelete.id, {
      onSuccess: () => {
        if (jobOpenings.length === 1 && page > 1) {
          setPage(page - 1)
        }
        setJobToDelete(null)
      }
    })
  }, [jobToDelete, jobOpenings.length, page, deleteMutation])

  // Table Columns
  const columns = useMemo<CommonTableColumn<JobOpeningType>[]>(
    () => [
      {
        id: 'name',
        header: 'Job Title & ID',
        sortable: true,
         className: 'w-[50%]',
        cellClassName: 'max-w-0 overflow-hidden', 
        render: (job) => (
          <div className="flex flex-col gap-1">
            <TruncatedText className="font-semibold text-foreground">
              {job.name}
            </TruncatedText>
            <div className="text-xs uppercase tracking-wider text-muted-foreground">
              JOB-{job.id.substring(0, 6)}
            </div>
          </div>
        ),
      },
      {
        id: 'isOpen',
        header: 'Status',
        sortable: true,
        className: 'w-[35%]',
        render: (job) => (
          <span
    className={cn(
      "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
      job.isOpen
        ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600"
        : "border-muted bg-muted text-muted-foreground"
    )}
  >
    {job.isOpen ? "Open" : "Closed"}
  </span>
        ),
      },
      {
        id: 'actions',
        header: 'Actions',
        sortable: false,
        className: 'w-[15%]',
        headerClassName: 'text-center',
        cellClassName: 'relative text-center',
        render: (job) => (
          <div className="">
            <ActionMenu
              jobOpening={job}
              onToggleStatus={handleToggleStatus}
              onEdit={openEditForm}
              onDelete={handleDeleteJob}
            />
          </div>
        ),
      },
    ],
    [openEditForm, handleToggleStatus, handleDeleteJob]
  )

  return (
    <>
      <div className="space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
              <span>Job Openings</span>
              <span>/</span>
              <span className="font-medium text-foreground">Manage Job Openings</span>
            </div>
            <h1 className="text-2xl font-bold text-foreground">
              Manage <span className="text-blue-500 dark:text-blue-300">Job Openings</span>
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">Configure job openings.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={() => setFiltersOpen((prev) => !prev)}>
              <Filter className="size-4" />
              Filters
            </Button>
            <Button className="bg-blue-500 text-white hover:bg-blue-500/90" onClick={openNewForm}>
              <Plus className="size-4" />
              New Job Opening
            </Button>
          </div>
        </div>
        
        <JobOpeningStats stats={globalStats} isLoading={loadingStats} />
        
        {filtersOpen && (
          <CommonFilter
            fields={jobOpeningFilterFields}
            values={filters}
            description="Filter Job Openings by name, status or created date."
            onChange={handleFilterChange}
            onClear={clearFilters}
          />
        )} 

        <div className="mt-8">
          <CommonTable
            columns={columns}
            data={jobOpenings}
            getRowKey={(job, i) => `${job.id}-${i}`}
            sorting={sorting}
            onSortingChange={setSorting}
            loading={loadingJobOpenings}
            loadingMessage="Loading job openings..."
            maxBodyHeightClassName="max-h-[520px]"
            emptyIcon={<Briefcase className="size-5" />}
            emptyTitle="No job openings found"
            emptyDescription="Try adjusting the filters or create a new job opening."
            pagination={{
              currentPage: page,
              pageSize: pageSize,
              pageSizeOptions: PAGE_SIZE_OPTIONS,
              totalItems: totalItems,
              totalPages: totalPages,
              startItem: totalItems === 0 ? 0 : (page - 1) * pageSize + 1,
              endItem: Math.min(page * pageSize, totalItems),
              onPageChange: setPage,
              onPageSizeChange: handlePageSizeChange,
            }}
          />
        </div>
      </div>

      <JobOpeningForm
        open={formOpen}
        formKey={editingJobOpening?.id ?? 'new'}
        onOpenChange={handleOpenChange}
        defaultValues={editingFormValues}
        onSubmit={saveJobOpening}
        isSubmitting={savingJobOpening}
      />
      <Dialog open={!!jobToDelete} onOpenChange={(open) => !open && setJobToDelete(null)}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              Delete Job Opening
            </DialogTitle>
          </DialogHeader>
          
          <div className="py-4">
            <p className="text-sm text-foreground">
              Are you sure you want to delete <strong className="font-semibold">{jobToDelete?.name}</strong>? This action cannot be undone.
            </p>
          </div>
          
          <div className="mt-2 flex justify-end gap-3">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setJobToDelete(null)}
              disabled={deleteMutation.isPending}
            >
              Cancel
            </Button>
            <Button 
              type="button" 
              variant="destructive" 
              onClick={confirmDelete}
              disabled={deletingJobOpening}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {deletingJobOpening ? 'Deleting...' : 'Delete Job'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

    </>
  )
}