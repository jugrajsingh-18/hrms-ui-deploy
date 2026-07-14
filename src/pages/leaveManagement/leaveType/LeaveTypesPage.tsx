import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import {
  LEAVE_TYPE_FORM_ID,
  LeaveType,
  LeaveTypeDetails,
  LeaveTypeForm,
  LeaveTypeFormValues,
  LeaveTypeStatusBadge,
  useLeaveTypes,
  useLeaveType,
  useCreateLeaveType,
  useUpdateLeaveType,
  useDeleteLeaveType,
  type LeaveTypeResponseDto,
  type ListLeaveTypesQuery,
} from '@/features/leaveType'
import { CommonAuditHistory } from '@/shared/components/common/commonAuditHistory/CommonAuditHistory'
import { formatTableCreatedDate } from '@/shared/components/common/commonAuditHistory/commonAuditHistory.utils'
import { TruncatedText } from '@/shared/components/common/truncatedText/TruncatedText'
import { CommonDrawer } from '@/shared/components/common/commonDrawer/CommonDrawer'
import { CommonFilter } from '@/shared/components/common/commonFilter/CommonFilter'
import { CommonTable } from '@/shared/components/common/commonTable/CommonTable'
import {
  CommonTableColumn,
  CommonTableSorting,
} from '@/shared/components/common/commonTable/commonTable.types'
import { Button } from '@/shared/components/ui/button'
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/popover'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { cn } from '@/shared/utils'
import {
  Check,
  Eye,
  Filter,
  History,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
  Umbrella,
} from 'lucide-react'
import {
  CommonFilterField,
  CommonFilterValue,
  CommonFilterValues,
} from '@/shared/components/common/commonFilter/commonFilter.types'

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const
const SEARCH_DEBOUNCE_MS = 500

const leaveTypeFilterFields: CommonFilterField[] = [
  {
    key: 'search',
    label: 'Search',
    type: 'search',
    placeholder: 'Search name or code',
    colSpan: 2,
  },
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    options: [
      { label: 'All statuses', value: '' },
      { label: 'Active', value: 'active' },
      { label: 'Inactive', value: 'inactive' },
    ],
  },
  { key: 'created', label: 'Created Date', type: 'date' },
]

const initialFilters = {
  search: '',
  status: '',
  created: '',
} satisfies CommonFilterValues

const NOT_UPDATED_ACTOR_LABEL = 'Not updated yet'
const NOT_UPDATED_TIME_LABEL = 'N/A'

const formatLeaveTypeTimestamp = (timestamp: string): string => {
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return timestamp

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date)
}

const resolveCreatedByName = (actorName: string | undefined, actorId: string | undefined): string =>
  actorName || actorId || 'Unknown'

const hasLeaveTypeBeenUpdated = (dto: LeaveTypeResponseDto): boolean =>
  Boolean(dto.updatedBy || dto.updatedByName)

const toLeaveType = (dto: LeaveTypeResponseDto): LeaveType => {
  const wasUpdated = hasLeaveTypeBeenUpdated(dto)

  return {
    id: dto.id,
    name: dto.name,
    code: dto.code,
    status: dto.isActive ? 'Active' : 'Inactive',
    createdAt: formatLeaveTypeTimestamp(dto.createdAt),
    createdBy: resolveCreatedByName(dto.createdByName, dto.createdBy),
    updatedAt:
      wasUpdated && dto.updatedAt
        ? formatLeaveTypeTimestamp(dto.updatedAt)
        : NOT_UPDATED_TIME_LABEL,
    updatedBy: wasUpdated
      ? resolveCreatedByName(dto.updatedByName, dto.updatedBy)
      : NOT_UPDATED_ACTOR_LABEL,
    color: dto.colorHex ?? '#64748b',
  }
}

const toLeaveTypeFormValues = (leaveType: LeaveType): LeaveTypeFormValues => ({
  name: leaveType.name,
  code: leaveType.code,
  color: leaveType.color,
  active: leaveType.status === 'Active',
})

const sortableColumnMap: Record<string, ListLeaveTypesQuery['sortBy']> = {
  name: 'name',
  code: 'code',
  status: 'isActive',
}

type ActionMenuProps = {
  leaveType: LeaveType
  onView: (leaveType: LeaveType) => void
  onEdit: (leaveType: LeaveType) => void
  onDelete: (leaveType: LeaveType) => void
}

const ActionMenu = memo(function ActionMenu({
  leaveType,
  onView,
  onEdit,
  onDelete,
}: ActionMenuProps) {
  const [isOpen, setIsOpen] = useState(false)

  const handleView = useCallback(() => {
    setIsOpen(false)
    onView(leaveType)
  }, [leaveType, onView])

  const handleEdit = useCallback(() => {
    setIsOpen(false)
    onEdit(leaveType)
  }, [leaveType, onEdit])

  const handleDelete = useCallback(() => {
    setIsOpen(false)
    onDelete(leaveType)
  }, [leaveType, onDelete])

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            size="icon-sm"
            className={cn(
              'bg-background text-foreground hover:bg-muted',
              isOpen && 'border-ring ring-2 ring-ring/20',
            )}
          />
        }
      >
        <MoreHorizontal className="size-4" />
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="w-52 gap-0 overflow-visible p-1">
        <button
          type="button"
          onClick={handleView}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm hover:bg-muted"
        >
          <Eye className="size-4" />
          View leave type
        </button>
        <button
          type="button"
          onClick={handleEdit}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm hover:bg-muted"
        >
          <Pencil className="size-4" />
          Edit leave type
        </button>
        <div className="group/history relative">
          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm hover:bg-muted group-hover/history:bg-muted"
          >
            <History className="size-4" />
            History
          </button>
          <div className="pointer-events-none absolute right-full top-0 z-50 mr-2 hidden group-hover/history:pointer-events-auto group-hover/history:block group-focus-within/history:pointer-events-auto group-focus-within/history:block">
            <CommonAuditHistory
              createdBy={leaveType.createdBy}
              createdAt={leaveType.createdAt}
              updatedBy={leaveType.updatedBy}
              updatedAt={leaveType.updatedAt}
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

export function LeaveTypesPage() {
  const [filters, setFilters] = useState(initialFilters)
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZE_OPTIONS)[number]>(20)
  const [page, setPage] = useState(1)
  const [sorting, setSorting] = useState<CommonTableSorting | null>(null)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [editingLeaveType, setEditingLeaveType] = useState<LeaveType | null>(null)
  const [viewOpen, setViewOpen] = useState(false)
  const [selectedLeaveTypeId, setSelectedLeaveTypeId] = useState<string | null>(null)
  const [leaveTypeToDelete, setLeaveTypeToDelete] = useState<LeaveType | null>(null)

  const searchFilter = typeof filters.search === 'string' ? filters.search.trim() : ''
  const debouncedSearchFilter = useDebouncedValue(searchFilter, SEARCH_DEBOUNCE_MS, () => {
    setPage(1)
  })

  const leaveTypeQuery = useMemo<ListLeaveTypesQuery>(() => {
    const created = typeof filters.created === 'string' ? filters.created.trim() : ''
    const status = typeof filters.status === 'string' ? filters.status : ''
    const sortBy = sorting ? sortableColumnMap[sorting.columnId] : undefined

    return {
      page,
      limit: pageSize,
      search: debouncedSearchFilter || undefined,
      includeInactive: status === '' || status === 'inactive' ? true : undefined,
      isActive: status === 'active' ? true : status === 'inactive' ? false : undefined,
      created: created || undefined,
      sortBy,
      sortOrder: sortBy ? sorting?.direction : undefined,
    }
  }, [debouncedSearchFilter, filters.created, filters.status, page, pageSize, sorting])

  const { data: paginatedData, isFetching: loadingLeaveTypes } = useLeaveTypes(leaveTypeQuery)

  const totalItems = paginatedData?.total ?? 0
  const totalPages = Math.max(1, paginatedData?.totalPages ?? 1)

  const leaveTypes = useMemo(() => (paginatedData?.data ?? []).map(toLeaveType), [paginatedData])

  useEffect(() => {
    if (totalPages > 0 && page > totalPages) {
      setPage(totalPages)
    }
  }, [page, totalPages])

  const { data: selectedLeaveTypeDto, isLoading: loadingLeaveTypeDetails } = useLeaveType(
    selectedLeaveTypeId ?? undefined,
  )

  const selectedLeaveType = useMemo(
    () => (selectedLeaveTypeDto ? toLeaveType(selectedLeaveTypeDto) : null),
    [selectedLeaveTypeDto],
  )

  const createLeaveType = useCreateLeaveType()
  const updateLeaveType = useUpdateLeaveType()
  const deleteLeaveType = useDeleteLeaveType()

  const savingLeaveType = createLeaveType.isPending || updateLeaveType.isPending
  const deletingLeaveType = deleteLeaveType.isPending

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
    setPage(1)
  }, [])

  const hasActiveFilters = useMemo(() => {
    return (
      String(filters.search ?? '').trim() !== String(initialFilters.search ?? '').trim() ||
      String(filters.status ?? '') !== String(initialFilters.status ?? '') ||
      String(filters.created ?? '') !== String(initialFilters.created ?? '')
    )
  }, [filters])

  const openNewForm = useCallback(() => {
    setEditingLeaveType(null)
    setFormOpen(true)
  }, [])

  const closeForm = useCallback(() => {
    setFormOpen(false)
  }, [])

  const closeViewDrawer = useCallback(() => {
    setViewOpen(false)
    setSelectedLeaveTypeId(null)
  }, [])

  const openEditForm = useCallback(
    (leaveType: LeaveType) => {
      closeViewDrawer()
      setEditingLeaveType(leaveType)
      setFormOpen(true)
    },
    [closeViewDrawer],
  )

  const editingFormValues = useMemo(
    () => (editingLeaveType ? toLeaveTypeFormValues(editingLeaveType) : undefined),
    [editingLeaveType],
  )

  const saveLeaveType = useCallback(
    async (values: LeaveTypeFormValues) => {
      const name = values.name.trim()
      const code = values.code.trim().toUpperCase()
      const payload = {
        name,
        code,
        isActive: values.active,
        colorHex: values.color,
      }

      if (editingLeaveType) {
        await updateLeaveType.mutateAsync({ id: editingLeaveType.id, data: payload })
      } else {
        await createLeaveType.mutateAsync(payload)
      }

      closeForm()
    },
    [closeForm, editingLeaveType, createLeaveType, updateLeaveType],
  )

  const handleViewLeaveType = useCallback((leaveType: LeaveType) => {
    setSelectedLeaveTypeId(leaveType.id)
    setViewOpen(true)
  }, [])

  const requestDeleteLeaveType = useCallback((leaveType: LeaveType) => {
    setLeaveTypeToDelete(leaveType)
  }, [])

  const cancelDeleteLeaveType = useCallback(() => {
    if (!deletingLeaveType) {
      setLeaveTypeToDelete(null)
    }
  }, [deletingLeaveType])

  const confirmDeleteLeaveType = useCallback(async () => {
    if (!leaveTypeToDelete) return

    await deleteLeaveType.mutateAsync(leaveTypeToDelete.id)
    setLeaveTypeToDelete(null)
    if (selectedLeaveTypeId === leaveTypeToDelete.id) {
      closeViewDrawer()
    }
  }, [closeViewDrawer, deleteLeaveType, leaveTypeToDelete, selectedLeaveTypeId])

  const columns = useMemo<CommonTableColumn<LeaveType>[]>(
    () => [
      {
        id: 'color',
        header: 'Color',
        className: 'w-[13%]',
        render: (lt) => (
          <span
            className="block size-5 rounded-md shadow-sm"
            style={{ backgroundColor: lt.color }}
            aria-label={`${lt.name} color`}
          />
        ),
      },
      {
        id: 'name',
        header: 'Name',
        className: 'w-[25%]',
        cellClassName: 'max-w-0 overflow-hidden font-semibold text-foreground',
        sortable: true,
        getSortValue: (lt) => lt.name,
        render: (lt) => <TruncatedText>{lt.name}</TruncatedText>,
      },
      {
        id: 'code',
        header: 'Code',
        className: 'w-[14%]',
        sortable: true,
        getSortValue: (lt) => lt.code,
        render: (lt) => (
          <span className="rounded-md border border-border bg-muted px-2 py-1 font-mono text-xs font-semibold text-foreground">
            {lt.code}
          </span>
        ),
      },
      {
        id: 'status',
        header: 'Status',
        className: 'w-[17%]',
        sortable: true,
        getSortValue: (lt) => lt.status,
        render: (lt) => <LeaveTypeStatusBadge status={lt.status} />,
      },
      {
        id: 'actions',
        header: 'Actions',
        className: 'w-[11%]',
        headerClassName: 'text-center',
        cellClassName: 'text-center',
        render: (lt) => (
          <ActionMenu
            leaveType={lt}
            onView={handleViewLeaveType}
            onEdit={openEditForm}
            onDelete={requestDeleteLeaveType}
          />
        ),
      },
    ],
    [handleViewLeaveType, openEditForm, requestDeleteLeaveType],
  )

  const currentPage = Math.min(page, totalPages)
  const startIndex = (currentPage - 1) * pageSize
  const endIndex = Math.min(startIndex + leaveTypes.length, totalItems)

  const setPageSafely = useCallback(
    (nextPage: number) => {
      setPage(() => Math.min(Math.max(nextPage, 1), totalPages))
    },
    [totalPages],
  )

  const handleSortingChange = useCallback((nextSorting: CommonTableSorting | null) => {
    setSorting(nextSorting)
    setPage(1)
  }, [])

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
            <span>Leave Management</span>
            <span>/</span>
            <span className="font-medium text-foreground">Leave Types</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            Leave <span className="text-blue-500 dark:text-blue-300">Types</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Configure leave types with unique codes, colors, and active status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={hasActiveFilters ? 'secondary' : 'outline'}
            size="sm"
            className={cn(
              'shrink-0',
              filtersOpen && 'ring-2 ring-ring/20',
              hasActiveFilters &&
                'border-blue-500/40 bg-blue-500/10 text-blue-600 hover:bg-blue-500/15 dark:text-blue-300',
            )}
            onClick={() => setFiltersOpen((v) => !v)}
          >
            <Filter className={cn('size-4', hasActiveFilters && 'fill-current')} />
            Filters
          </Button>
          <Button className="bg-blue-500 text-white hover:bg-blue-500/90" onClick={openNewForm}>
            <Plus className="size-4" />
            New Leave Type
          </Button>
        </div>
      </div>

      {filtersOpen && (
        <CommonFilter
          fields={leaveTypeFilterFields}
          values={filters}
          description="Filter leave types by name, code, status or created date."
          onChange={handleFilterChange}
          onClear={clearFilters}
        />
      )}

      <CommonTable
        columns={columns}
        data={leaveTypes}
        getRowKey={(lt, i) => `${lt.id}-${i}`}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        loading={loadingLeaveTypes}
        loadingMessage="Loading leave types..."
        maxBodyHeightClassName="max-h-[520px]"
        emptyIcon={<Umbrella className="size-5" />}
        emptyTitle="No leave types found"
        emptyDescription="Try adjusting the filters or create a new leave type."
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
        open={Boolean(leaveTypeToDelete)}
        title="Delete Leave Type"
        message={
          leaveTypeToDelete ? (
            <>
              Are you sure you want to delete{' '}
              <span className="break-all font-semibold text-foreground">
                &quot;{leaveTypeToDelete.name}&quot;
              </span>
              ? This action cannot be undone.
            </>
          ) : null
        }
        confirmLabel="Delete"
        variant="destructive"
        loading={deletingLeaveType}
        onConfirm={confirmDeleteLeaveType}
        onCancel={cancelDeleteLeaveType}
      />

      <CommonDrawer
        open={formOpen}
        title={editingLeaveType ? 'Edit Leave Type' : 'New Leave Type'}
        subtitle={
          editingLeaveType
            ? `Update ${editingLeaveType.code} leave category`
            : 'Create a leave category'
        }
        icon={<Umbrella className="size-5" />}
        onClose={closeForm}
        footer={
          <>
            <Button variant="outline" onClick={closeForm}>
              Cancel
            </Button>
            <Button
              type="submit"
              form={LEAVE_TYPE_FORM_ID}
              className="bg-blue-500 text-white hover:bg-blue-500/90"
              disabled={savingLeaveType}
            >
              <Check className="size-4" />
              {savingLeaveType
                ? editingLeaveType
                  ? 'Updating...'
                  : 'Saving...'
                : editingLeaveType
                  ? 'Update Leave Type'
                  : 'Save Leave Type'}
            </Button>
          </>
        }
      >
        <LeaveTypeForm
          open={formOpen}
          formKey={editingLeaveType?.id ?? 'new'}
          defaultValues={editingFormValues}
          onSubmit={saveLeaveType}
        />
      </CommonDrawer>

      <CommonDrawer
        open={viewOpen}
        title={selectedLeaveType?.name ?? ''}
        subtitle={
          selectedLeaveType
            ? `Code: ${selectedLeaveType.code} - Created ${formatTableCreatedDate(selectedLeaveType.createdAt)}`
            : undefined
        }
        icon={<Umbrella className="size-5" />}
        loading={loadingLeaveTypeDetails}
        loadingLabel="Loading leave type details..."
        onClose={closeViewDrawer}
        footer={
          <>
            <Button variant="outline" onClick={closeViewDrawer}>
              Close
            </Button>
            <Button
              className="bg-blue-500 text-white hover:bg-blue-500/90"
              disabled={!selectedLeaveType}
              onClick={() => {
                if (selectedLeaveType) {
                  openEditForm(selectedLeaveType)
                }
              }}
            >
              <Pencil className="size-4" />
              Edit
            </Button>
          </>
        }
      >
        {selectedLeaveType && <LeaveTypeDetails leaveType={selectedLeaveType} />}
      </CommonDrawer>
    </div>
  )
}
