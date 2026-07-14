import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import {
  LeavePolicy,
  LeavePolicyDetails,
  LeavePolicyStatusBadge,
  useLeavePolicies,
  useLeavePolicy,
  useCreateLeavePolicy,
  useUpdateLeavePolicy,
  useDeleteLeavePolicy,
  useApplyLeavePolicy,
  LeavePolicyForm,
  LEAVE_POLICY_FORM_ID,
  initialRuleSlab,
  type LeaveEligibilityRuleDto,
  type LeavePolicyFormValues,
  type LeavePolicyResponseDto,
  type ListLeavePoliciesQuery,
} from '@/features/leavePolicy'
import { useLeaveTypes } from '@/features/leaveType'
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
  AlertTriangle,
  Check,
  Eye,
  Filter,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  ScrollText,
  Trash2,
  Users,
} from 'lucide-react'
import {
  CommonFilterField,
  CommonFilterValue,
  CommonFilterValues,
} from '@/shared/components/common/commonFilter/commonFilter.types'

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const
const SEARCH_DEBOUNCE_MS = 500

const initialFilters = {
  leaveTypeId: '',
  search: '',
  periodFrom: '',
  periodTo: '',
  status: '',
} satisfies CommonFilterValues

const SYSTEM_ACTOR_LABEL = 'Not updated yet'

const formatTimestamp = (timestamp: string): string => {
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

const resolveAuditActorName = (
  actorName: string | undefined,
  actorId: string | undefined,
): string => actorName || actorId || SYSTEM_ACTOR_LABEL

const toLeavePolicy = (dto: LeavePolicyResponseDto): LeavePolicy => ({
  id: dto.id,
  name: dto.name,
  leaveTypeId: dto.leaveTypeId,
  leaveTypeName: dto.leaveType?.name ?? '-',
  leaveTypeCode: dto.leaveType?.code ?? '-',
  leaveTypeColor: dto.leaveType?.colorHex ?? '#64748b',
  effectiveFrom: dto.effectiveFrom,
  effectiveTo: dto.effectiveTo,
  carryForwardDate: dto.carryForwardDate,
  isPaid: dto.isPaid,
  isHalfDayAllowed: dto.isHalfDayAllowed,
  sandwichRule: dto.sandwichRule,
  disableQuotaProration: dto.disableQuotaProration,
  requiresDocument: dto.requiresDocument,
  minNoticeDays: dto.minNoticeDays,
  benefitMinServiceMonths: dto.benefitMinServiceMonths,
  status: dto.isActive ? 'Active' : 'Inactive',
  rawQuotaRules: dto.leavePolicyRules ?? dto.leaveQuotaRule,
  rawEligibilityRule: dto.leaveEligibilityRules ?? dto.leaveEligibilityRule,
  createdAt: formatTimestamp(dto.createdAt),
  createdBy: resolveAuditActorName(dto.createdByName, dto.createdBy),
  updatedAt: formatTimestamp(dto.updatedAt),
  updatedBy: resolveAuditActorName(dto.updatedByName, dto.updatedBy),
})

const toLeavePolicyFormValues = (policy: LeavePolicy): LeavePolicyFormValues => {
  // Backend persists rule slabs with snake_case keys (LeavePolicyRuleSlabDto).
  const slabs = policy.rawQuotaRules?.map((r) => ({
    minExperienceMonths: r.min_experience_months ?? 0,
    maxExperienceMonths: r.max_experience_months ?? 12,
    annualQuota: r.annual_quota ?? 10,
    carryForwardMax: r.carry_forward_max ?? 0,
  }))

  return {
    leaveTypeId: policy.leaveTypeId,
    name: policy.name,
    effectiveFrom: policy.effectiveFrom.split('T')[0] ?? policy.effectiveFrom,
    effectiveTo: policy.effectiveTo.split('T')[0] ?? policy.effectiveTo,
    carryForwardDate: policy.carryForwardDate.split('T')[0] ?? policy.carryForwardDate,
    isPaid: policy.isPaid,
    isHalfDayAllowed: policy.isHalfDayAllowed,
    sandwichRule: policy.sandwichRule,
    disableQuotaProration: policy.disableQuotaProration,
    requiresDocument: policy.requiresDocument,
    minNoticeDays: policy.minNoticeDays,
    benefitMinServiceMonths: policy.benefitMinServiceMonths ?? undefined,
    isActive: policy.status === 'Active',
    ruleSlabs: slabs && slabs.length > 0 ? slabs : [initialRuleSlab],
    eligibilityRules:
      policy.rawEligibilityRule != null &&
      typeof policy.rawEligibilityRule === 'object' &&
      'operator' in policy.rawEligibilityRule
        ? (policy.rawEligibilityRule as LeavePolicyFormValues['eligibilityRules'])
        : undefined,
  }
}

const GROUP_OPERATORS = new Set(['AND', 'OR'])

// The builder always keeps a `rules` field array under every node (including
// leaves) for react-hook-form's useFieldArray. The API rejects a `rules` key
// that isn't a non-empty array, so strip it from leaf (comparison) nodes and
// strip field/value from group nodes before sending.
const sanitizeEligibilityRule = (node: LeaveEligibilityRuleDto): LeaveEligibilityRuleDto => {
  if (GROUP_OPERATORS.has(node.operator)) {
    return {
      operator: node.operator,
      rules: (node.rules ?? []).map(sanitizeEligibilityRule),
    }
  }
  return {
    operator: node.operator,
    field: node.field,
    value: node.value,
  }
}

const sortableColumnMap: Record<string, ListLeavePoliciesQuery['sortBy']> = {
  name: 'name',
  effectiveFrom: 'effectiveFrom',
  effectiveTo: 'effectiveTo',
  minNoticeDays: 'minNoticeDays',
}

type ActionMenuProps = {
  policy: LeavePolicy
  onView: (policy: LeavePolicy) => void
  onEdit: (policy: LeavePolicy) => void
  onDelete: (policy: LeavePolicy) => void
}

const ActionMenu = memo(function ActionMenu({ policy, onView, onEdit, onDelete }: ActionMenuProps) {
  const [isOpen, setIsOpen] = useState(false)

  const handleView = useCallback(() => {
    setIsOpen(false)
    onView(policy)
  }, [policy, onView])

  const handleEdit = useCallback(() => {
    setIsOpen(false)
    onEdit(policy)
  }, [policy, onEdit])

  const handleDelete = useCallback(() => {
    setIsOpen(false)
    onDelete(policy)
  }, [policy, onDelete])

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
          View policy
        </button>
        <button
          type="button"
          onClick={handleEdit}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm hover:bg-muted"
        >
          <Pencil className="size-4" />
          Edit policy
        </button>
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

export function LeavePoliciesPage() {
  const [filters, setFilters] = useState(initialFilters)
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZE_OPTIONS)[number]>(20)
  const [page, setPage] = useState(1)
  const [sorting, setSorting] = useState<CommonTableSorting | null>(null)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [editingPolicyId, setEditingPolicyId] = useState<string | null>(null)
  const [viewOpen, setViewOpen] = useState(false)
  const [selectedPolicyId, setSelectedPolicyId] = useState<string | null>(null)
  const [policyToDelete, setPolicyToDelete] = useState<LeavePolicy | null>(null)

  const searchFilter = typeof filters.search === 'string' ? filters.search.trim() : ''
  const debouncedSearchFilter = useDebouncedValue(searchFilter, SEARCH_DEBOUNCE_MS, () => {
    setPage(1)
  })

  const leavePolicyQuery = useMemo<ListLeavePoliciesQuery>(() => {
    const status = typeof filters.status === 'string' ? filters.status : ''
    const leaveTypeId = typeof filters.leaveTypeId === 'string' ? filters.leaveTypeId : ''
    const periodFrom = typeof filters.periodFrom === 'string' ? filters.periodFrom : ''
    const periodTo = typeof filters.periodTo === 'string' ? filters.periodTo : ''
    const sortBy = sorting ? sortableColumnMap[sorting.columnId] : undefined

    return {
      page,
      limit: pageSize,
      search: debouncedSearchFilter || undefined,
      leaveTypeId: leaveTypeId || undefined,
      effectiveFrom: periodFrom || undefined,
      effectiveTo: periodTo || undefined,
      isActive: status === 'active' ? true : status === 'inactive' ? false : undefined,
      sortBy,
      sortOrder:
        sortBy && sorting ? (sorting.direction.toUpperCase() as 'ASC' | 'DESC') : undefined,
    }
  }, [
    debouncedSearchFilter,
    filters.status,
    filters.leaveTypeId,
    filters.periodFrom,
    filters.periodTo,
    page,
    pageSize,
    sorting,
  ])

  const {
    data: paginatedData,
    isLoading: loadingPolicies,
    isError: policiesError,
    refetch: refetchPolicies,
  } = useLeavePolicies(leavePolicyQuery)

  const { data: leaveTypesData } = useLeaveTypes({ page: 1, limit: 100, isActive: true })

  const policyFilterFields = useMemo<CommonFilterField[]>(
    () => [
      {
        key: 'leaveTypeId',
        label: 'Leave Type',
        type: 'select',
        options: [
          { label: 'All leave types', value: '' },
          ...(leaveTypesData?.data ?? []).map((lt) => ({ label: lt.name, value: lt.id })),
        ],
      },
      {
        key: 'search',
        label: 'Policy Name',
        type: 'search',
        placeholder: 'Search policy',
      },
      {
        key: 'periodFrom',
        label: 'Period From',
        type: 'date',
      },
      {
        key: 'periodTo',
        label: 'Period To',
        type: 'date',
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
    ],
    [leaveTypesData],
  )

  const totalItems = paginatedData?.total ?? 0
  const totalPages = Math.max(1, paginatedData?.totalPages ?? 1)

  const policies = useMemo(() => (paginatedData?.data ?? []).map(toLeavePolicy), [paginatedData])

  useEffect(() => {
    if (totalPages > 0 && page > totalPages) {
      setPage(totalPages)
    }
  }, [page, totalPages])

  const { data: selectedPolicyDto, isLoading: loadingPolicyDetails } = useLeavePolicy(
    selectedPolicyId ?? undefined,
  )

  const selectedPolicy = useMemo(
    () => (selectedPolicyDto ? toLeavePolicy(selectedPolicyDto) : null),
    [selectedPolicyDto],
  )

  const { data: editingPolicyDto, isLoading: loadingEditingPolicy } = useLeavePolicy(
    editingPolicyId ?? undefined,
  )

  const editingPolicy = useMemo(
    () => (editingPolicyDto ? toLeavePolicy(editingPolicyDto) : null),
    [editingPolicyDto],
  )

  const createLeavePolicy = useCreateLeavePolicy()
  const updateLeavePolicy = useUpdateLeavePolicy()
  const deleteLeavePolicy = useDeleteLeavePolicy()
  const applyLeavePolicy = useApplyLeavePolicy()

  const savingPolicy = createLeavePolicy.isPending || updateLeavePolicy.isPending
  const deletingPolicy = deleteLeavePolicy.isPending
  const applyingPolicy = applyLeavePolicy.isPending

  const [applyPolicyConfirmOpen, setApplyPolicyConfirmOpen] = useState(false)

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

  const closeViewDrawer = useCallback(() => {
    setViewOpen(false)
    setSelectedPolicyId(null)
  }, [])

  const openNewForm = useCallback(() => {
    setEditingPolicyId(null)
    setFormOpen(true)
  }, [])

  const closeForm = useCallback(() => {
    setFormOpen(false)
    setEditingPolicyId(null)
  }, [])

  const openEditForm = useCallback(
    (policy: LeavePolicy) => {
      closeViewDrawer()
      setEditingPolicyId(policy.id)
      setFormOpen(true)
    },
    [closeViewDrawer],
  )

  const handleViewPolicy = useCallback((policy: LeavePolicy) => {
    setSelectedPolicyId(policy.id)
    setViewOpen(true)
  }, [])

  const requestDeletePolicy = useCallback((policy: LeavePolicy) => {
    setPolicyToDelete(policy)
  }, [])

  const cancelDeletePolicy = useCallback(() => {
    if (!deletingPolicy) {
      setPolicyToDelete(null)
    }
  }, [deletingPolicy])

  const confirmDeletePolicy = useCallback(async () => {
    if (!policyToDelete) return

    await deleteLeavePolicy.mutateAsync(policyToDelete.id)
    setPolicyToDelete(null)
    if (selectedPolicyId === policyToDelete.id) {
      closeViewDrawer()
    }
  }, [closeViewDrawer, deleteLeavePolicy, policyToDelete, selectedPolicyId])

  const requestApplyPolicy = useCallback(() => {
    setApplyPolicyConfirmOpen(true)
  }, [])

  const cancelApplyPolicy = useCallback(() => {
    if (!applyingPolicy) {
      setApplyPolicyConfirmOpen(false)
    }
  }, [applyingPolicy])

  const confirmApplyPolicy = useCallback(async () => {
    if (!editingPolicy) return

    await applyLeavePolicy.mutateAsync({ id: editingPolicy.id, data: {} })
    setApplyPolicyConfirmOpen(false)
  }, [applyLeavePolicy, editingPolicy])

  const editingFormValues = useMemo(() => {
    if (!editingPolicy) return undefined
    return toLeavePolicyFormValues(editingPolicy)
  }, [editingPolicy])

  const savePolicy = useCallback(
    async (values: LeavePolicyFormValues) => {
      const payload = {
        leaveTypeId: values.leaveTypeId,
        name: values.name.trim(),
        effectiveFrom: values.effectiveFrom,
        effectiveTo: values.effectiveTo,
        carryForwardDate: values.carryForwardDate,
        isPaid: values.isPaid,
        isHalfDayAllowed: values.isHalfDayAllowed,
        sandwichRule: values.sandwichRule,
        disableQuotaProration: values.disableQuotaProration,
        requiresDocument: values.requiresDocument,
        minNoticeDays: values.minNoticeDays,
        benefitMinServiceMonths: values.benefitMinServiceMonths,
        isActive: values.isActive,
        // Backend expects snake_case keys for rule slabs (LeavePolicyRuleSlabDto).
        leavePolicyRules: values.ruleSlabs.map((slab) => ({
          min_experience_months: slab.minExperienceMonths,
          max_experience_months: slab.maxExperienceMonths,
          annual_quota: slab.annualQuota,
          carry_forward_max: slab.carryForwardMax,
        })),
        leaveEligibilityRules: values.eligibilityRules
          ? sanitizeEligibilityRule(values.eligibilityRules as LeaveEligibilityRuleDto)
          : null,
      }

      if (editingPolicy) {
        await updateLeavePolicy.mutateAsync({ id: editingPolicy.id, data: payload })
      } else {
        await createLeavePolicy.mutateAsync(payload)
      }

      closeForm()
    },
    [closeForm, editingPolicy, createLeavePolicy, updateLeavePolicy],
  )

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    if (Number.isNaN(date.getTime())) return dateStr
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date)
  }

  const columns = useMemo<CommonTableColumn<LeavePolicy>[]>(
    () => [
      {
        id: 'name',
        header: 'Policy Name',
        className: 'w-[22%]',
        cellClassName: 'max-w-0 overflow-hidden font-semibold text-foreground',
        sortable: true,
        getSortValue: (p) => p.name,
        render: (p) => (
          <span className="truncate block" title={p.name}>
            {p.name}
          </span>
        ),
      },
      {
        id: 'leaveType',
        header: 'Leave Type',
        className: 'w-[18%]',
        render: (p) => (
          <div className="flex items-center gap-2">
            <span
              className="block size-3 shrink-0 rounded-sm shadow-sm"
              style={{ backgroundColor: p.leaveTypeColor }}
            />
            <span className="truncate text-sm">{p.leaveTypeName}</span>
          </div>
        ),
      },
      {
        id: 'effectiveFrom',
        header: 'Effective From',
        className: 'w-[13%]',
        sortable: true,
        getSortValue: (p) => p.effectiveFrom,
        render: (p) => (
          <span className="text-sm text-muted-foreground">{formatDate(p.effectiveFrom)}</span>
        ),
      },
      {
        id: 'effectiveTo',
        header: 'Effective To',
        className: 'w-[13%]',
        sortable: true,
        getSortValue: (p) => p.effectiveTo,
        render: (p) => (
          <span className="text-sm text-muted-foreground">{formatDate(p.effectiveTo)}</span>
        ),
      },
      {
        id: 'isPaid',
        header: 'Paid',
        className: 'w-[8%]',
        render: (p) => (
          <span
            className={cn(
              'rounded-md px-2 py-0.5 text-xs font-bold',
              p.isPaid
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'bg-muted text-muted-foreground',
            )}
          >
            {p.isPaid ? 'Yes' : 'No'}
          </span>
        ),
      },
      {
        id: 'isHalfDayAllowed',
        header: 'Half Day',
        className: 'w-[8%]',
        render: (p) => (
          <span
            className={cn(
              'rounded-md px-2 py-0.5 text-xs font-bold',
              p.isHalfDayAllowed
                ? 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
                : 'bg-muted text-muted-foreground',
            )}
          >
            {p.isHalfDayAllowed ? 'Yes' : 'No'}
          </span>
        ),
      },
      {
        id: 'minNoticeDays',
        header: 'Notice',
        className: 'w-[7%]',
        sortable: true,
        getSortValue: (p) => p.minNoticeDays,
        render: (p) => <span className="text-sm text-muted-foreground">{p.minNoticeDays}d</span>,
      },
      {
        id: 'status',
        header: 'Status',
        className: 'w-[11%]',
        render: (p) => <LeavePolicyStatusBadge status={p.status} />,
      },
      {
        id: 'actions',
        header: 'Actions',
        className: 'w-[10%]',
        headerClassName: 'text-right',
        cellClassName: 'relative text-right',
        render: (p) => (
          <ActionMenu
            policy={p}
            onView={handleViewPolicy}
            onEdit={openEditForm}
            onDelete={requestDeletePolicy}
          />
        ),
      },
    ],
    [handleViewPolicy, openEditForm, requestDeletePolicy],
  )

  const currentPage = Math.min(page, totalPages)
  const startIndex = (currentPage - 1) * pageSize
  const endIndex = Math.min(startIndex + policies.length, totalItems)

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
            <span className="font-medium text-foreground">Leave Policies</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            Leave <span className="text-blue-500 dark:text-blue-300">Policies</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage leave policies, quotas, and eligibility rules.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => setFiltersOpen((v) => !v)}>
            <Filter className="size-4" />
            Filters
          </Button>
          <Button className="bg-blue-500 text-white hover:bg-blue-500/90" onClick={openNewForm}>
            <Plus className="size-4" />
            New Policy
          </Button>
        </div>
      </div>

      {filtersOpen && (
        <CommonFilter
          fields={policyFilterFields}
          values={filters}
          description="Filter policies by leave type, policy, period or status."
          onChange={handleFilterChange}
          onClear={clearFilters}
        />
      )}

      {policiesError && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <span className="flex items-center gap-2">
            <AlertTriangle className="size-4 shrink-0" />
            Unable to load leave policies. Please try again.
          </span>
          <Button variant="outline" size="sm" onClick={() => refetchPolicies()}>
            <RefreshCw className="size-4" />
            Retry
          </Button>
        </div>
      )}

      <CommonTable
        columns={columns}
        data={policies}
        getRowKey={(p, i) => `${p.id}-${i}`}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        loading={loadingPolicies}
        loadingMessage="Loading leave policies..."
        maxBodyHeightClassName="max-h-[520px]"
        emptyIcon={
          policiesError ? <AlertTriangle className="size-5" /> : <ScrollText className="size-5" />
        }
        emptyTitle={policiesError ? 'Unable to load leave policies' : 'No leave policies found'}
        emptyDescription={
          policiesError ? 'Something went wrong while loading data.' : 'Try adjusting the filters.'
        }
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
        open={Boolean(policyToDelete)}
        title="Delete Leave Policy"
        message={
          policyToDelete ? (
            <>
              Are you sure you want to delete{' '}
              <span className="break-all font-semibold text-foreground">
                &quot;{policyToDelete.name}&quot;
              </span>
              ? This action cannot be undone.
            </>
          ) : null
        }
        confirmLabel="Delete"
        variant="destructive"
        loading={deletingPolicy}
        onConfirm={confirmDeletePolicy}
        onCancel={cancelDeletePolicy}
      />

      <ConfirmDialog
        open={applyPolicyConfirmOpen}
        title="Apply Changes to Employees"
        message={
          editingPolicy ? (
            <>
              This recalculates leave balances for every employee currently assigned to{' '}
              <span className="break-all font-semibold text-foreground">
                &quot;{editingPolicy.name}&quot;
              </span>{' '}
              using the saved quota and eligibility rules. Continue?
            </>
          ) : null
        }
        confirmLabel="Apply Changes"
        loading={applyingPolicy}
        onConfirm={confirmApplyPolicy}
        onCancel={cancelApplyPolicy}
      />

      <CommonDrawer
        open={formOpen}
        title={editingPolicyId ? 'Edit Leave Policy' : 'New Leave Policy'}
        subtitle={
          editingPolicyId
            ? editingPolicy
              ? `Update ${editingPolicy.name}`
              : 'Loading policy...'
            : 'Create a leave policy'
        }
        icon={<ScrollText className="size-5" />}
        size="2xl"
        loading={!!editingPolicyId && loadingEditingPolicy}
        loadingLabel="Loading policy details..."
        onClose={closeForm}
        footer={
          <div className="flex w-full flex-col gap-3">
            {editingPolicy && (
              <div className="flex items-center gap-3 rounded-lg border border-amber-500/20 bg-amber-500/10 px-3.5 py-2.5">
                <Users className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-foreground">Employee policy update</p>
                  <p className="text-xs text-muted-foreground">
                    Apply these saved rules to assigned employees and recalculate their leave
                    balances.
                  </p>
                </div>
                <span className="shrink-0 rounded-md bg-amber-500/15 px-2 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                  Ready
                </span>
              </div>
            )}
            <div className="flex items-center justify-end gap-2">
              <Button variant="outline" onClick={closeForm}>
                Cancel
              </Button>
              <Button
                onClick={() =>
                  (
                    document.getElementById(LEAVE_POLICY_FORM_ID) as HTMLFormElement | null
                  )?.requestSubmit()
                }
                className="bg-blue-500 text-white hover:bg-blue-500/90"
                disabled={savingPolicy}
              >
                <Check className="size-4" />
                {savingPolicy
                  ? editingPolicy
                    ? 'Updating...'
                    : 'Saving...'
                  : editingPolicy
                    ? 'Update Policy'
                    : 'Save Policy'}
              </Button>
              {editingPolicy && (
                <Button variant="outline" onClick={requestApplyPolicy} disabled={applyingPolicy}>
                  <RefreshCw className="size-4" />
                  Apply Changes to Employees
                </Button>
              )}
            </div>
          </div>
        }
      >
        <LeavePolicyForm
          open={formOpen}
          formKey={editingPolicy?.id ?? 'new'}
          defaultValues={editingFormValues}
          onSubmit={savePolicy}
        />
      </CommonDrawer>

      <CommonDrawer
        open={viewOpen}
        title={selectedPolicy?.name ?? ''}
        subtitle={selectedPolicy ? `${selectedPolicy.leaveTypeName} - Policy details` : undefined}
        icon={<ScrollText className="size-5" />}
        loading={loadingPolicyDetails}
        loadingLabel="Loading policy details..."
        onClose={closeViewDrawer}
        footer={
          <>
            <Button variant="outline" onClick={closeViewDrawer}>
              Close
            </Button>
            <Button
              className="bg-blue-500 text-white hover:bg-blue-500/90"
              disabled={!selectedPolicy}
              onClick={() => {
                if (selectedPolicy) {
                  openEditForm(selectedPolicy)
                }
              }}
            >
              <Pencil className="size-4" />
              Edit
            </Button>
          </>
        }
      >
        {selectedPolicy && <LeavePolicyDetails policy={selectedPolicy} />}
      </CommonDrawer>
    </div>
  )
}
