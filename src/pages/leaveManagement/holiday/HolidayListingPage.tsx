import { CommonFilter } from '@/shared/components/common/commonFilter/CommonFilter'
import { Button } from '@/shared/components/ui/button'
import {
  Calendar,
  Check,
  Filter,
  History,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  Power,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react'
import type {
  CommonFilterField,
  CommonFilterValue,
  CommonFilterValues,
} from '@/shared/components/common/commonFilter/commonFilter.types'
import { memo, useCallback, useMemo, useState } from 'react'
import type {
  CommonTableColumn,
  CommonTableSorting,
} from '@/shared/components/common/commonTable/commonTable.types'
import { CommonTable } from '@/shared/components/common/commonTable/CommonTable'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/components/ui/popover'
import { CommonAuditHistory } from '@/shared/components/common/commonAuditHistory/CommonAuditHistory'
import { cn } from '@/shared/utils'
import { HolidayFormValues, HolidayType } from '@/features/holiday/types'
import { Checkbox } from '@/shared/components/ui/checkbox'
import { HolidayStatusBadge } from '@/features/holiday/components/HolidayStatusBadge'
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog'
import { useConfirmDialog } from '@/shared/hooks/useConfirmDialog'
import { CommonDrawer } from '@/shared/components/common/commonDrawer/CommonDrawer'
import {
  HOLIDAY_FORM_ID,
  HolidayForm,
  HolidayGenerateModal,
  HolidayImportModal,
  ListHolidaysQuery,
  useBulkCreateHolidays,
  useBulkDeleteHoliday,
  useBulkUpdateHolidayStatus,
  useCreateHoliday,
  useDeleteHoliday,
  useDuplicateHolidayYear,
  useHolidays,
  useUpdateHoliday,
} from '@/features/holiday'
import type { HolidayGenerateFormValues } from '@/features/holiday/schemas/holidayGenerate.schema'
import { HolidayImportRecord } from '@/features/holiday/utils/holidayImport.utils'
import { TruncatedText } from '@/shared/components/common/truncatedText/TruncatedText'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'

// Page Constants
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const
const SEARCH_DEBOUNCE_MS = 500
const CURRENT_YEAR = String(new Date().getFullYear())
const NOT_UPDATED_ACTOR_LABEL = 'Not updated yet'
const NOT_UPDATED_TIME_LABEL = 'N/A'

//Helper Function
const getYearOptions = (startYear = new Date().getFullYear() + 2, count = 4) => [
  { label: 'All years', value: '' },
  ...Array.from({ length: count }, (_, index) => {
    const year = startYear - index

    return {
      label: String(year),
      value: String(year),
    }
  }),
]

const formatHolidayTimestamp = (timestamp?: string): string => {
  if (!timestamp) return NOT_UPDATED_TIME_LABEL

  const date = new Date(timestamp)

  if (Number.isNaN(date.getTime())) {
    return NOT_UPDATED_TIME_LABEL
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date)
}

const hasHolidayBeenUpdated = (holiday: HolidayType): boolean =>
  Boolean(holiday.updatedBy || holiday.updaterName)

// Holiday Filter Configuration
export const holidayFilterFields: CommonFilterField[] = [
  {
    key: 'search',
    label: 'Search',
    type: 'search',
    placeholder: 'Holiday name',
  },
  {
    key: 'year',
    label: 'Year',
    type: 'select',
    options: getYearOptions(),
  },
  {
    key: 'isOptional',
    label: 'Holiday Category',
    type: 'select',
    options: [
      { label: 'All holidays', value: '' },
      { label: 'Mandatory', value: 'false' },
      { label: 'Optional', value: 'true' },
    ],
  },
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    options: [
      { label: 'All status', value: '' },
      { label: 'Active', value: 'active' },
      { label: 'Inactive', value: 'inactive' },
    ],
  },
]

const initialFilters: CommonFilterValues = {
  search: '',
  year: CURRENT_YEAR,
  isOptional: '',
  status: '',
}

// Holiday Action Menu
type ActionMenuProps = {
  holiday: HolidayType
  onEdit: (holiday: HolidayType) => void
  onDelete: (holiday: HolidayType) => void
}

const ActionMenu = memo(function ActionMenu({ holiday, onEdit, onDelete }: ActionMenuProps) {
  const [isOpen, setIsOpen] = useState(false)

  const handleEdit = useCallback(() => {
    setIsOpen(false)
    onEdit(holiday)
  }, [holiday, onEdit])

  const handleDelete = useCallback(() => {
    setIsOpen(false)
    onDelete(holiday)
  }, [holiday, onDelete])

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
          onClick={handleEdit}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm hover:bg-muted"
        >
          <Pencil className="size-4" />
          Edit Holiday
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
              createdBy={holiday.creatorName ?? '-'}
              createdAt={holiday.createdAt}
              updatedBy={holiday.updaterName ?? '-'}
              updatedAt={holiday.updatedAt}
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

// Holiday Listing Page
const HolidayListingPage = () => {
  const [filters, setFilters] = useState<CommonFilterValues>(initialFilters)
  const [sorting, setSorting] = useState<CommonTableSorting | null>(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [selectedHolidayIds, setSelectedHolidayIds] = useState<string[]>([])
  const { dialog, openConfirm, closeConfirm, confirm } = useConfirmDialog()
  const [showFilters, setShowFilters] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingHoliday, setEditingHoliday] = useState<HolidayType | null>(null)
  const [isFormDirty, setIsFormDirty] = useState(false)
  const [isFormValid, setIsFormValid] = useState(false)
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false)
  const [isImportModalOpen, setIsImportModalOpen] = useState(false)
  const [isImporting, setIsImporting] = useState(false)

  // API Mutations
  const createHoliday = useCreateHoliday()
  const updateHoliday = useUpdateHoliday()
  const deleteHoliday = useDeleteHoliday()
  const bulkCreate = useBulkCreateHolidays()
  const bulkUpdateStatus = useBulkUpdateHolidayStatus()
  const bulkDeleteHoliday = useBulkDeleteHoliday()
  const duplicateYearMutation = useDuplicateHolidayYear()

  // Derived State
  const saving = createHoliday.isPending || updateHoliday.isPending
  const searchFilter = typeof filters.search === 'string' ? filters.search.trim() : ''
  const debouncedSearchFilter = useDebouncedValue(searchFilter, SEARCH_DEBOUNCE_MS, () => {
    setPage(1)
  })

  // Filter & Sorting Handlers
  const handleSortingChange = useCallback((value: CommonTableSorting | null) => {
    setSorting(value)
    setPage(1)
  }, [])

  const handleFilterChange = useCallback(
    (key: string, _: CommonFilterValue, updatedFilters: CommonFilterValues) => {
      setFilters(updatedFilters)

      if (key !== 'search') {
        setPage(1)
      }
    },
    [],
  )

  const handleClearFilters = useCallback(() => {
    setFilters(initialFilters)
    setPage(1)
  }, [])

  // Holiday Query Configuration
  const sortBy = useMemo<ListHolidaysQuery['sortBy']>(() => {
    switch (sorting?.columnId) {
      case 'date':
        return 'holidayDate'

      case 'name':
        return 'name'

      case 'optional':
        return 'isOptional'

      case 'status':
        return 'isActive'

      case 'year':
        return 'year'

      case 'createdAt':
        return 'createdAt'

      case 'updatedAt':
        return 'updatedAt'

      default:
        return 'holidayDate'
    }
  }, [sorting])

  const holidayQuery = useMemo(
    () => ({
      page,
      limit: pageSize,
      search: debouncedSearchFilter || undefined,
      year: filters.year ? Number(filters.year) : undefined,
      isOptional: filters.isOptional === '' ? undefined : filters.isOptional === 'true',
      isActive: filters.status === '' ? undefined : filters.status === 'active',
      sortBy,
      sortOrder: sorting?.direction?.toUpperCase() as 'ASC' | 'DESC',
    }),
    [debouncedSearchFilter, filters, sortBy, sorting, page, pageSize],
  )

  const { data: holidayResponse, isLoading, isFetching } = useHolidays(holidayQuery)

  const holidays = useMemo(
    () =>
      (holidayResponse?.items ?? []).map((holiday) => {
        const wasUpdated = hasHolidayBeenUpdated(holiday)

        return {
          ...holiday,
          createdAt: formatHolidayTimestamp(holiday.createdAt),
          updatedAt: wasUpdated
            ? formatHolidayTimestamp(holiday.updatedAt)
            : NOT_UPDATED_TIME_LABEL,
          updaterName: wasUpdated ? holiday.updaterName : NOT_UPDATED_ACTOR_LABEL,
        }
      }),
    [holidayResponse],
  )

  // Holiday CRUD Handlers
  const handleHolidayImport = async (holidays: HolidayImportRecord[], _file: File) => {
    try {
      setIsImporting(true)

      await bulkCreate.mutateAsync({
        holidays: holidays.map((holiday) => ({
          name: holiday.name,
          holidayDate: holiday.date,
          isOptional: holiday.isOptional,
          isActive: holiday.isActive,
        })),
      })

      setIsImportModalOpen(false)
    } catch (error) {
      console.error(error)
    } finally {
      setIsImporting(false)
    }
  }

  const handleAddHoliday = useCallback(() => {
    setEditingHoliday(null)
    setDrawerOpen(true)
  }, [])

  const handleEditHoliday = useCallback((holiday: HolidayType) => {
    setEditingHoliday(holiday)

    setDrawerOpen(true)
  }, [])

  const closeDrawer = () => {
    setDrawerOpen(false)
    setEditingHoliday(null)

    setIsFormDirty(false)
    setIsFormValid(false)
  }

  const handleCloseDrawer = useCallback(() => {
    if (!isFormDirty) {
      closeDrawer()
      return
    }

    openConfirm({
      title: 'Discard Changes',
      message: 'You have unsaved changes. Are you sure you want to close this drawer?',
      confirmLabel: 'Discard',
      variant: 'destructive',

      onConfirm: async () => {
        closeDrawer()
      },
    })
  }, [isFormDirty, openConfirm])

  const handleDeleteHoliday = useCallback(
    (holiday: HolidayType) => {
      openConfirm({
        title: 'Delete Holiday',
        message: (
          <div className="space-y-2 text-left">
            <p>
              Are you sure you want to delete{' '}
              <span className="font-semibold break-all">"{holiday.name}"</span>?
            </p>

            <p className="text-sm text-muted-foreground">This action cannot be undone.</p>
          </div>
        ),
        confirmLabel: 'Delete',
        variant: 'destructive',
        onConfirm: async () => {
          await deleteHoliday.mutateAsync(holiday.id)
        },
      })
    },
    [openConfirm, deleteHoliday],
  )

  const handleSubmitHoliday = async (values: HolidayFormValues) => {
    if (editingHoliday) {
      await updateHoliday.mutateAsync({
        id: editingHoliday.id,
        data: {
          name: values.name,
          holidayDate: values.date,
          isOptional: values.isOptional,
          isActive: values.isActive,
        },
      })
    } else {
      await createHoliday.mutateAsync({
        name: values.name,
        holidayDate: values.date,
        year: new Date(values.date).getFullYear(),
        isOptional: values.isOptional,
        isActive: values.isActive,
      })
    }

    closeDrawer()
  }

  const handleGenerateHoliday = async (values: HolidayGenerateFormValues) => {
    try {
      if (values.source === 'existing') {
        await duplicateYearMutation.mutateAsync({
          sourceYear: Number(values.sourceYear),
          targetYear: Number(values.targetYear),
          overwriteExisting: values.overwriteExisting,
          fetchFromCalendarApi: false,
        })
      } else {
        await duplicateYearMutation.mutateAsync({
          sourceYear: new Date().getFullYear(),
          targetYear: Number(values.targetYear),
          overwriteExisting: values.overwriteExisting,
          fetchFromCalendarApi: true,
          countryCode: values.countryCode,
        })
      }

      setIsGenerateModalOpen(false)
    } catch (error) {
      console.error(error)
    }
  }

  // Holiday Status & Bulk Action Handlers
  const handleToggleHolidayStatus = useCallback(
    (holiday: HolidayType) => {
      const nextStatus = !holiday.isActive

      openConfirm({
        title: nextStatus ? 'Activate Holiday' : 'Inactivate Holiday',
        message: (
          <>
            Are you sure you want to{' '}
            <span className="font-semibold">{nextStatus ? 'activate' : 'inactivate'}</span>{' '}
            <span className="font-semibold break-all">"{holiday.name}"</span>?
          </>
        ),
        confirmLabel: nextStatus ? 'Activate' : 'Inactivate',
        variant: 'default',
        onConfirm: async () => {
          await updateHoliday.mutateAsync({
            id: holiday.id,
            data: {
              isActive: nextStatus,
            },
          })
        },
      })
    },
    [openConfirm, updateHoliday],
  )

  const handleBulkActivate = useCallback(() => {
    openConfirm({
      title: 'Activate Holidays',
      message: `Activate ${selectedHolidayIds.length} selected holidays?`,
      confirmLabel: 'Activate',
      variant: 'default',
      onConfirm: async () => {
        await bulkUpdateStatus.mutateAsync({
          holidayIds: selectedHolidayIds,
          isActive: true,
        })
        setSelectedHolidayIds([])
      },
    })
  }, [selectedHolidayIds, openConfirm, bulkUpdateStatus])

  const handleBulkDeactivate = useCallback(() => {
    openConfirm({
      title: 'Inactivate Holidays',
      message: `Inactivate ${selectedHolidayIds.length} selected holidays?`,
      confirmLabel: 'Inactivate',
      variant: 'default',
      onConfirm: async () => {
        await bulkUpdateStatus.mutateAsync({
          holidayIds: selectedHolidayIds,
          isActive: false,
        })
        setSelectedHolidayIds([])
      },
    })
  }, [selectedHolidayIds, openConfirm, bulkUpdateStatus])

  const handleBulkDelete = useCallback(() => {
    openConfirm({
      title: 'Delete Holidays',
      message: (
        <div className="space-y-2 text-left">
          <p>
            Are you sure you want to delete{' '}
            <span className="font-semibold">{selectedHolidayIds.length} selected holidays</span>?
          </p>
          <p className="text-sm text-muted-foreground">This action cannot be undone.</p>
        </div>
      ),
      confirmLabel: 'Delete',
      variant: 'destructive',
      onConfirm: async () => {
        await bulkDeleteHoliday.mutateAsync({
          ids: selectedHolidayIds,
        })
        setSelectedHolidayIds([])
      },
    })
  }, [selectedHolidayIds, openConfirm, bulkDeleteHoliday])

  // Holiday Table Columns
  const baseColumns = useMemo<CommonTableColumn<HolidayType>[]>(
    () => [
      {
        id: 'date',
        header: 'Holiday Date',
        sortable: true,
        getSortValue: (row) => new Date(row.holidayDate).getTime(),
        render: (row) => {
          const date = new Date(row.holidayDate)

          const day = date.toLocaleDateString('en-US', {
            day: '2-digit',
          })

          const monthYear = date.toLocaleDateString('en-US', {
            month: 'short',
            year: 'numeric',
          })

          const weekDay = date.toLocaleDateString('en-US', {
            weekday: 'long',
          })

          return (
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold leading-none text-foreground">{day}</p>
              </div>

              <div>
                <p className="font-medium text-foreground">{monthYear}</p>

                <p className="text-xs text-muted-foreground">{weekDay}</p>
              </div>
            </div>
          )
        },
      },
      {
        id: 'name',
        header: 'Holiday Name',
        sortable: true,
        getSortValue: (row) => row.name,
        render: (row) => (
          <div>
            <TruncatedText>{row.name}</TruncatedText>
          </div>
        ),
      },
      {
        id: 'optional',
        header: 'Holiday Category',
        getSortValue: (row) => Number(row.isOptional),
        render: (row) =>
          row.isOptional ? (
            <span className="rounded-full bg-yellow-500/10 px-3 py-1 text-xs font-semibold text-yellow-500">
              Optional
            </span>
          ) : (
            <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-600">
              Mandatory
            </span>
          ),
      },
      {
        id: 'status',
        header: 'Status',
        sortable: true,
        getSortValue: (row) => Number(row.isActive),

        render: (row) => (
          <HolidayStatusBadge
            status={row.isActive ? 'Active' : 'Inactive'}
            onClick={() => handleToggleHolidayStatus(row)}
          />
        ),
      },
      {
        id: 'actions',
        header: 'Actions',
        headerClassName: 'text-center',
        cellClassName: 'text-center',
        render: (holiday) => (
          <ActionMenu holiday={holiday} onEdit={handleEditHoliday} onDelete={handleDeleteHoliday} />
        ),
      },
    ],
    [handleDeleteHoliday, handleEditHoliday, handleToggleHolidayStatus],
  )

  // Table Row Selection
  const handleHolidaySelection = useCallback((holidayId: string, checked: boolean) => {
    setSelectedHolidayIds((previous) => {
      if (checked) {
        return [...previous, holidayId]
      }

      return previous.filter((id) => id !== holidayId)
    })
  }, [])

  const handleSelectAll = useCallback(
    (checked: boolean) => {
      if (checked) {
        setSelectedHolidayIds(holidays.map((holiday) => holiday.id))
        return
      }

      setSelectedHolidayIds([])
    },
    [holidays],
  )

  const isAllSelected =
    holidays.length > 0 && holidays.every((holiday) => selectedHolidayIds.includes(holiday.id))

  //Bulk Actions
  const selectedHolidays = useMemo(
    () => holidays.filter((holiday) => selectedHolidayIds.includes(holiday.id)),
    [holidays, selectedHolidayIds],
  )
  const hasActiveSelected = selectedHolidays.some((holiday) => holiday.isActive)
  const hasInactiveSelected = selectedHolidays.some((holiday) => !holiday.isActive)
  const disableActivate = !hasInactiveSelected || (hasActiveSelected && hasInactiveSelected)
  const disableDeactivate = !hasActiveSelected || (hasActiveSelected && hasInactiveSelected)

  // Complete Table Configuration
  const columns = useMemo<CommonTableColumn<HolidayType>[]>(
    () => [
      {
        id: 'select',
        header: (
          <Checkbox
            checked={isAllSelected}
            onCheckedChange={(checked) => handleSelectAll(Boolean(checked))}
          />
        ),
        className: 'w-14',
        render: (holiday) => (
          <Checkbox
            checked={selectedHolidayIds.includes(holiday.id)}
            onCheckedChange={(checked) => handleHolidaySelection(holiday.id, Boolean(checked))}
          />
        ),
      },

      ...baseColumns,
    ],
    [baseColumns, handleHolidaySelection, handleSelectAll, isAllSelected, selectedHolidayIds],
  )

  // Table Pagination
  const pagination = useMemo(
    () => ({
      currentPage: page,
      pageSize,
      pageSizeOptions: PAGE_SIZE_OPTIONS,
      totalItems: holidayResponse?.total ?? 0,
      totalPages: holidayResponse?.totalPages ?? 1,
      startItem: holidayResponse?.total ? (page - 1) * pageSize + 1 : 0,
      endItem: Math.min(page * pageSize, holidayResponse?.total ?? 0),

      onPageChange: setPage,

      onPageSizeChange: (size: number) => {
        setPageSize(size)
        setPage(1)
      },
    }),
    [page, pageSize, holidayResponse],
  )

  // Derived UI State
  const listTitle = String(filters.year ?? '').trim() ? `${filters.year} Holidays` : 'All Holidays'

  const hasActiveFilters = useMemo(() => {
    return (
      String(filters.search ?? '').trim() !== String(initialFilters.search ?? '').trim() ||
      String(filters.year ?? '') !== String(initialFilters.year ?? '') ||
      String(filters.isOptional ?? '') !== String(initialFilters.isOptional ?? '') ||
      String(filters.status ?? '') !== String(initialFilters.status ?? '')
    )
  }, [filters])

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
            <span>Leave Management</span>
            <span>/</span>
            <span className="font-medium text-foreground">Holidays</span>
          </div>

          <h1 className="text-2xl font-bold text-foreground">
            Holiday <span className="text-blue-500 dark:text-blue-300">Calendar</span>
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage holidays for precise leave tracking.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            disabled={bulkUpdateStatus.isPending || bulkDeleteHoliday.isPending}
            onClick={() => setIsImportModalOpen(true)}
          >
            <Upload className="size-4" />
            Bulk Import
          </Button>

          <Button
            variant="outline"
            disabled={duplicateYearMutation.isPending}
            onClick={() => setIsGenerateModalOpen(true)}
          >
            <RotateCcw className="size-4" />
            Generate Year
          </Button>

          <Button
            onClick={handleAddHoliday}
            disabled={saving || createHoliday.isPending || updateHoliday.isPending}
            className="bg-blue-500 text-white hover:bg-blue-500/90"
          >
            <Plus className="size-4" />
            New Holiday
          </Button>
        </div>
      </div>

      {/* Holiday List & Bulk Actions */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500 dark:text-blue-300">
              <Calendar className="size-4" />
            </div>

            <div>
              <h3 className="text-base font-semibold leading-tight text-foreground">{listTitle}</h3>
            </div>
          </div>

          {selectedHolidayIds.length > 0 && (
            <>
              <div className="hidden h-8 w-px shrink-0 bg-border sm:block" />

              <div className="flex flex-wrap items-center gap-2.5 rounded-lg border border-border/80 bg-muted/30 px-3 py-2">
                <span className="text-sm text-muted-foreground">
                  <span className="font-semibold tabular-nums text-foreground">
                    {selectedHolidayIds.length}
                  </span>{' '}
                  selected
                </span>

                <div className="flex flex-wrap items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={disableActivate}
                    onClick={handleBulkActivate}
                  >
                    <Check className="size-4" />
                    Activate
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={disableDeactivate}
                    onClick={handleBulkDeactivate}
                  >
                    <Power className="size-4" />
                    Inactivate
                  </Button>

                  <Button variant="destructive" size="sm" onClick={handleBulkDelete}>
                    <Trash2 className="size-4" />
                    Delete
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>

        <Button
          variant={hasActiveFilters ? 'secondary' : 'outline'}
          size="sm"
          className={cn(
            'shrink-0 self-end sm:self-auto',
            showFilters && 'ring-2 ring-ring/20',
            hasActiveFilters &&
              'border-blue-500/40 bg-blue-500/10 text-blue-600 hover:bg-blue-500/15 dark:text-blue-300',
          )}
          onClick={() => setShowFilters((prev) => !prev)}
        >
          <Filter className={cn(hasActiveFilters && 'fill-current')} />
          Filters
        </Button>
      </div>

      {showFilters && (
        <CommonFilter
          fields={holidayFilterFields}
          values={filters}
          onChange={handleFilterChange}
          onClear={handleClearFilters}
          clearLabel="Clear Filter"
        />
      )}

      <CommonTable
        columns={columns}
        data={holidays}
        getRowKey={(row) => row.id}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        loading={isLoading || isFetching}
        pagination={pagination}
        maxBodyHeightClassName="max-h-[500px]"
        emptyTitle="No holidays found"
        emptyDescription="Try adjusting the filters or create a new holiday."
      />

      {/* Dialogs & Drawers */}
      <ConfirmDialog
        open={dialog.open}
        title={dialog.title}
        message={dialog.message}
        confirmLabel={dialog.confirmLabel}
        variant={dialog.variant}
        loading={dialog.loading}
        onCancel={closeConfirm}
        onConfirm={confirm}
      />

      <CommonDrawer
        open={drawerOpen}
        onClose={handleCloseDrawer}
        size="sm"
        title={editingHoliday ? 'Edit Holiday' : 'Add Holiday'}
        subtitle={editingHoliday ? 'Update holiday details.' : 'Create a new holiday.'}
        icon={<Calendar className="size-5" />}
        footer={
          <>
            <Button variant="outline" onClick={handleCloseDrawer}>
              Cancel
            </Button>

            <Button
              className="bg-blue-500 text-white hover:bg-blue-500/90"
              type="submit"
              form={HOLIDAY_FORM_ID}
              disabled={!isFormValid || saving}
            >
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {saving ? 'Saving...' : editingHoliday ? 'Save Changes' : 'Add Holiday'}
            </Button>
          </>
        }
      >
        <HolidayForm
          open={drawerOpen}
          loading={saving}
          isEditMode={Boolean(editingHoliday)}
          defaultValues={
            editingHoliday
              ? {
                  name: editingHoliday.name,
                  date: editingHoliday.holidayDate,
                  isOptional: editingHoliday.isOptional,
                  isActive: editingHoliday.isActive,
                }
              : undefined
          }
          onSubmit={handleSubmitHoliday}
          onDirtyChange={setIsFormDirty}
          onValidChange={setIsFormValid}
        />
      </CommonDrawer>

      <HolidayGenerateModal
        open={isGenerateModalOpen}
        loading={duplicateYearMutation.isPending}
        onClose={() => setIsGenerateModalOpen(false)}
        onSubmit={handleGenerateHoliday}
      />

      <HolidayImportModal
        open={isImportModalOpen}
        loading={isImporting}
        onClose={() => setIsImportModalOpen(false)}
        onSubmit={handleHolidayImport}
      />
    </div>
  )
}

export default HolidayListingPage
