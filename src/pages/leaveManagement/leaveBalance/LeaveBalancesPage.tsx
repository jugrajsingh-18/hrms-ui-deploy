import { useCallback, useMemo, useState } from 'react'
import { useCurrentUserPermissions } from '@/features/auth/hooks/useCurrentUserPermissions'
import {
  buildDrawerData,
  CarryForwardHistoryTab,
  EmployeeBalanceDrawer,
  EmployeeBalanceSummary,
  formatRemainingDays,
  getInitials,
  LeaveBalanceDetail,
  useEmployeeBalanceSummaries,
  useUserLeaveBalances,
  type EmployeeBalanceSummaryResponseDto,
  type LeaveBalanceResponseDto,
  type ListLeaveBalancesQuery,
} from '@/features/leaveBalance'
import { CommonFilter } from '@/shared/components/common/commonFilter/CommonFilter'
import {
  CommonFilterField,
  CommonFilterValue,
  CommonFilterValues,
} from '@/shared/components/common/commonFilter/commonFilter.types'
import { CommonTable } from '@/shared/components/common/commonTable/CommonTable'
import {
  CommonTableColumn,
  CommonTableSorting,
} from '@/shared/components/common/commonTable/commonTable.types'
import { Button } from '@/shared/components/ui/button'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { cn } from '@/shared/utils'
import {
  Filter,
  History,
  Info,
  Pencil,
  User,
  Wallet,
} from 'lucide-react'

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const
const SEARCH_DEBOUNCE_MS = 500
const CURRENT_YEAR = new Date().getFullYear()
const YEAR_LOOKBACK = 5
const YEAR_LOOKAHEAD = 1

const yearFilterOptions = Array.from(
  { length: YEAR_LOOKBACK + YEAR_LOOKAHEAD + 1 },
  (_, index) => {
    const year = CURRENT_YEAR + YEAR_LOOKAHEAD - index
    return {
      label: String(year),
      value: String(year),
    }
  },
)

const balanceFilterFields: CommonFilterField[] = [
  {
    key: 'search',
    label: 'Search',
    type: 'search',
    placeholder: 'Employee name, code, or email',
  },
  {
    key: 'year',
    label: 'Year',
    type: 'select',
    options: yearFilterOptions,
  },
]

const initialFilters = {
  search: '',
  year: String(CURRENT_YEAR),
} satisfies CommonFilterValues

const sortableColumnMap: Record<string, ListLeaveBalancesQuery['sortBy']> = {
  employee: 'fullName',
  totalRemaining: 'totalRemainingDays',
}

const toEmployeeSummary = (
  dto: EmployeeBalanceSummaryResponseDto,
): EmployeeBalanceSummary => ({
  userId: dto.userId,
  fullName: dto.fullName,
  employeeCode: dto.employeeCode,
  departmentId: dto.departmentId,
  year: dto.year,
  totalRemainingDays: dto.totalRemainingDays,
  leaveTypeCount: dto.leaveTypeCount,
  initials: getInitials(dto.fullName),
})

const toLeaveBalanceDetail = (dto: LeaveBalanceResponseDto): LeaveBalanceDetail => ({
  id: dto.id,
  leaveTypeName: dto.leaveType?.name ?? 'Unknown',
  leaveTypeCode: dto.leaveType?.code ?? '—',
  leaveTypeColor: dto.leaveType?.colorHex ?? '#64748b',
  policyName: dto.leavePolicy?.name ?? 'Unknown policy',
  allocatedDays: dto.allocatedDays,
  carryForwardDays: dto.carryForwardDays,
  usedDays: dto.usedDays,
  pendingDays: 0,
  remainingDays: dto.remainingDays,
  remainingLabel: formatRemainingDays(dto.remainingDays),
})

type LeaveBalancesTab = 'employee-balances' | 'carry-forward-history'

export function LeaveBalancesPage() {
  const [activeTab, setActiveTab] = useState<LeaveBalancesTab>('employee-balances')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZE_OPTIONS)[number]>(10)
  const [sorting, setSorting] = useState<CommonTableSorting | null>(null)
  const [filters, setFilters] = useState<CommonFilterValues>(initialFilters)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState<EmployeeBalanceSummary | null>(
    null,
  )

  const debouncedSearch = useDebouncedValue(
    typeof filters.search === 'string' ? filters.search.trim() : '',
    SEARCH_DEBOUNCE_MS,
    () => setPage(1),
  )
  const year = Number(typeof filters.year === 'string' ? filters.year : CURRENT_YEAR) || CURRENT_YEAR

  const listQuery = useMemo<ListLeaveBalancesQuery>(
    () => ({
      page,
      limit: pageSize,
      search: debouncedSearch || undefined,
      year,
      groupBy: 'employee',
      sortBy: sorting ? sortableColumnMap[sorting.columnId] : 'fullName',
      sortOrder: sorting?.direction ?? 'asc',
    }),
    [page, pageSize, debouncedSearch, year, sorting],
  )

  const { data: summaryResponse, isLoading } = useEmployeeBalanceSummaries(listQuery)
  const {
    data: userBalances = [],
    isLoading: loadingUserBalances,
    isError: userBalancesError,
  } = useUserLeaveBalances(selectedEmployee?.userId, selectedEmployee?.year)
  const { data: permissions } = useCurrentUserPermissions()

  const employees = useMemo(
    () => (summaryResponse?.data ?? []).map(toEmployeeSummary),
    [summaryResponse?.data],
  )

  const totalItems = summaryResponse?.total ?? 0
  const totalPages = summaryResponse?.totalPages ?? 1

  const drawerData = useMemo(() => {
    if (!selectedEmployee) return null

    return buildDrawerData(
      {
        userId: selectedEmployee.userId,
        fullName: selectedEmployee.fullName,
        employeeCode: selectedEmployee.employeeCode,
        departmentId: selectedEmployee.departmentId,
        year: selectedEmployee.year,
        totalRemainingDays: selectedEmployee.totalRemainingDays,
        initials: selectedEmployee.initials,
      },
      userBalances.map(toLeaveBalanceDetail),
    )
  }, [selectedEmployee, userBalances])

  const openEditDrawer = useCallback((employee: EmployeeBalanceSummary) => {
    setSelectedEmployee(employee)
    setDrawerOpen(true)
  }, [])

  const canAdjust = permissions?.canAdjustLeaveBalance ?? false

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

  const columns = useMemo<CommonTableColumn<EmployeeBalanceSummary>[]>(() => {
    const baseColumns: CommonTableColumn<EmployeeBalanceSummary>[] = [
      {
        id: 'employee',
        header: 'Employee',
        className: canAdjust ? 'w-[34%]' : 'w-[38%]',
        sortable: true,
        getSortValue: (row) => row.fullName,
        render: (row) => (
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-500 text-xs font-semibold text-white">
              {row.initials}
            </span>
            <div className="min-w-0">
              <p className="truncate font-semibold text-foreground">{row.fullName}</p>
              <p className="truncate text-xs text-muted-foreground">
                {row.departmentId ? `Dept ${row.departmentId}` : row.employeeCode ?? '—'}
              </p>
            </div>
          </div>
        ),
      },
      {
        id: 'totalRemaining',
        header: 'Total remaining',
        className: canAdjust ? 'w-[18%]' : 'w-[22%]',
        sortable: true,
        getSortValue: (row) => row.totalRemainingDays,
        render: (row) => (
          <div>
            <p className="text-xs text-muted-foreground">Total remaining</p>
            <p className="text-sm font-semibold text-foreground">
              {row.totalRemainingDays} days
            </p>
          </div>
        ),
      },
      {
        id: 'leaveTypes',
        header: 'Leave types',
        className: canAdjust ? 'w-[24%]' : 'w-[28%]',
        render: (row) => (
          <span className="text-sm text-muted-foreground">
            {row.leaveTypeCount} leave type{row.leaveTypeCount === 1 ? '' : 's'}
          </span>
        ),
      },
    ]

    if (!canAdjust) {
      return baseColumns
    }

    return [
      ...baseColumns,
      {
        id: 'actions',
        header: 'Actions',
        className: 'w-[10%]',
        headerClassName: 'text-right',
        cellClassName: 'text-right',
        render: (row) => (
          <Button
            variant="outline"
            size="icon-sm"
            className="bg-background text-foreground hover:bg-muted"
            aria-label={`Edit balances for ${row.fullName}`}
            onClick={() => openEditDrawer(row)}
          >
            <Pencil className="size-4" />
          </Button>
        ),
      },
    ]
  }, [canAdjust, openEditDrawer])

  const currentPage = Math.min(page, totalPages)
  const startIndex = (currentPage - 1) * pageSize
  const endIndex = Math.min(startIndex + employees.length, totalItems)

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
            <span>Leave Management</span>
            <span>/</span>
            <span className="font-medium text-foreground">Leave Balances</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            Leave <span className="text-blue-500 dark:text-blue-300">Balances</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage yearly policy balances and review carry-forward processing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => setFiltersOpen((v) => !v)}>
            <Filter className="size-4" />
            Filters
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('employee-balances')}
          className={cn(
            'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors',
            activeTab === 'employee-balances'
              ? 'border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400'
              : 'border-border bg-card text-muted-foreground hover:text-foreground',
          )}
        >
          <User className="size-4" />
          Employee Balances
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('carry-forward-history')}
          className={cn(
            'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors',
            activeTab === 'carry-forward-history'
              ? 'border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400'
              : 'border-border bg-card text-muted-foreground hover:text-foreground',
          )}
        >
          <History className="size-4" />
          Carry-forward History
        </button>
      </div>

      {activeTab === 'employee-balances' ? (
        <>
          <div className="flex items-start gap-3 rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-sm text-blue-800 dark:text-blue-100">
            <Info className="mt-0.5 size-4 shrink-0 text-blue-500 dark:text-blue-400" />
            <p>
              Edit allocated, carry-forward, and used values inline. Pending and remaining are
              read-only.
            </p>
          </div>

          {filtersOpen && (
            <CommonFilter
              fields={balanceFilterFields}
              values={filters}
              description="Filter employee balances by search or year."
              gridClassName="grid-cols-1 sm:grid-cols-[minmax(0,1fr)_140px]"
              onChange={handleFilterChange}
              onClear={clearFilters}
            />
          )}

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-foreground">
                Employee Balances · {year}
              </h2>
              <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                {totalItems} employee{totalItems === 1 ? '' : 's'}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {canAdjust
                ? 'Click the pencil icon to edit employee balances'
                : 'Select an employee to review all leave types'}
            </p>
          </div>

          <CommonTable
            columns={columns}
            data={employees}
            getRowKey={(row) => row.userId}
            sorting={sorting}
            onSortingChange={(nextSorting) => {
              setSorting(nextSorting)
              setPage(1)
            }}
            loading={isLoading}
            loadingMessage="Loading employee balances..."
            maxBodyHeightClassName="max-h-[520px]"
            emptyIcon={<Wallet className="size-5" />}
            emptyTitle="No employee balances found"
            emptyDescription="Try adjusting filters or allocate balances for employees."
            pagination={{
              currentPage,
              pageSize,
              pageSizeOptions: PAGE_SIZE_OPTIONS,
              totalItems,
              totalPages,
              startItem: totalItems === 0 ? 0 : startIndex + 1,
              endItem: endIndex,
              onPageChange: (nextPage) =>
                setPage(Math.min(Math.max(nextPage, 1), totalPages)),
              onPageSizeChange: (nextPageSize) => {
                setPageSize(nextPageSize as (typeof PAGE_SIZE_OPTIONS)[number])
                setPage(1)
              },
            }}
          />
        </>
      ) : (
        <CarryForwardHistoryTab />
      )}

      <EmployeeBalanceDrawer
        open={drawerOpen}
        mode="edit"
        data={drawerData}
        loading={loadingUserBalances}
        error={userBalancesError}
        canAdjust={permissions?.canAdjustLeaveBalance ?? false}
        onClose={() => {
          setDrawerOpen(false)
          setSelectedEmployee(null)
        }}
      />
    </div>
  )
}
