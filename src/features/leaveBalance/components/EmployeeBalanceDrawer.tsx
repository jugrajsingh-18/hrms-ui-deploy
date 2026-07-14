import { useEffect, useMemo, useState } from 'react'
import { CommonDrawer } from '@/shared/components/common/commonDrawer/CommonDrawer'
import { Button } from '@/shared/components/ui/button'
import { ConfirmDialog } from '@/shared/components/ui/confirm-dialog'
import { Input } from '@/shared/components/ui/input'
import { cn } from '@/shared/utils'
import { AlertCircle, User } from 'lucide-react'
import { useSaveLeaveBalanceChanges } from '../hooks/useLeaveBalanceMutations'
import { type EmployeeBalanceDrawerData, type LeaveBalanceDetail } from '../types'
import {
  computeRemainingDays,
  formatPendingDays,
  formatRemainingLabel,
  roundLeaveDays,
} from '../utils/balanceAdjustment'

type EditableBalanceRow = LeaveBalanceDetail

type EmployeeBalanceDrawerProps = {
  open: boolean
  mode: 'view' | 'edit'
  data: EmployeeBalanceDrawerData | null
  loading?: boolean
  error?: boolean
  canAdjust?: boolean
  onClose: () => void
}

const balanceFields = ['allocatedDays', 'carryForwardDays', 'usedDays'] as const

type BalanceField = (typeof balanceFields)[number]

function hasBalanceChanged(
  current: EditableBalanceRow,
  original: LeaveBalanceDetail | undefined,
): boolean {
  if (!original) return false

  return balanceFields.some((field) => current[field] !== original[field])
}

export function EmployeeBalanceDrawer({
  open,
  mode,
  data,
  loading = false,
  error = false,
  canAdjust = false,
  onClose,
}: EmployeeBalanceDrawerProps) {
  const [rows, setRows] = useState<EditableBalanceRow[]>([])
  const [discardConfirmOpen, setDiscardConfirmOpen] = useState(false)
  const saveChanges = useSaveLeaveBalanceChanges()
  const isEditable = canAdjust && mode === 'edit'

  useEffect(() => {
    if (!open) {
      setDiscardConfirmOpen(false)
    }
  }, [open])

  useEffect(() => {
    if (!open || !data) {
      setRows([])
      return
    }

    setRows(data.balances.map((balance) => ({ ...balance })))
  }, [data, open])

  const changedRows = useMemo(() => {
    if (!data) return []

    return rows.filter((row) => {
      const original = data.balances.find((balance) => balance.id === row.id)
      return hasBalanceChanged(row, original)
    })
  }, [data, rows])

  const hasUnsavedChanges = isEditable && changedRows.length > 0

  const hasInvalidRemaining = useMemo(
    () =>
      rows.some(
        (row) =>
          computeRemainingDays(row) < 0 ||
          row.allocatedDays < 0 ||
          row.carryForwardDays < 0 ||
          row.usedDays < 0,
      ),
    [rows],
  )

  const updateRow = (id: string, field: BalanceField, rawValue: string) => {
    const parsed = rawValue === '' ? 0 : Number(rawValue)
    const value = Number.isFinite(parsed) ? roundLeaveDays(parsed) : 0

    setRows((current) =>
      current.map((row) => {
        if (row.id !== id) return row

        const next = { ...row, [field]: value }
        const remainingDays = computeRemainingDays(next)

        return {
          ...next,
          remainingDays,
          remainingLabel: formatRemainingLabel(remainingDays),
        }
      }),
    )
  }

  const handleRequestClose = () => {
    if (hasUnsavedChanges) {
      setDiscardConfirmOpen(true)
      return
    }

    onClose()
  }

  const handleConfirmDiscard = () => {
    setDiscardConfirmOpen(false)
    onClose()
  }

  const handleSave = () => {
    if (!data || changedRows.length === 0 || hasInvalidRemaining) return

    const changes = changedRows.map((row) => ({
      id: row.id,
      data: {
        allocatedDays: row.allocatedDays,
        carryForwardDays: row.carryForwardDays,
        usedDays: row.usedDays,
      },
    }))

    saveChanges.mutate(
      {
        changes,
        userId: data.userId,
        year: data.year,
      },
      {
        onSuccess: () => {
          onClose()
        },
      },
    )
  }

  return (
    <>
      <CommonDrawer
        open={open}
        title={data?.fullName ?? 'Employee balances'}
        subtitle={
          data
            ? `${data.employeeCode ? `${data.employeeCode} · ` : ''}${data.departmentId ? `Dept ${data.departmentId}` : 'Employee balances'} · ${data.year}`
            : 'Leave balance breakdown'
        }
        icon={<User className="size-4" />}
        widthClassName="!w-full !max-w-4xl"
        loading={loading}
        loadingLabel="Loading leave balances..."
        onClose={handleRequestClose}
        footer={
          <div className="flex w-full items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              Pending and remaining values are read-only.
            </p>
            <div className="flex items-center gap-2">
              {isEditable ? (
                <>
                  <Button variant="outline" onClick={handleRequestClose}>
                    Close
                  </Button>
                  <Button
                    onClick={handleSave}
                    disabled={
                      saveChanges.isPending ||
                      changedRows.length === 0 ||
                      hasInvalidRemaining
                    }
                  >
                    {saveChanges.isPending ? 'Saving...' : 'Save Changes'}
                  </Button>
                </>
              ) : (
                <Button variant="outline" onClick={handleRequestClose}>
                  Close
                </Button>
              )}
            </div>
          </div>
        }
      >
      {error ? (
        <div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-medium">Unable to load leave balances</p>
            <p className="mt-1 text-destructive/90">
              Try closing and reopening the detail view.
            </p>
          </div>
        </div>
      ) : null}

      {!error && data ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-muted/20 p-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-blue-500 text-sm font-semibold text-white">
              {data.initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-foreground">{data.fullName}</p>
              <p className="text-xs text-muted-foreground">
                {data.employeeCode ? `${data.employeeCode} · ` : ''}
                {data.leaveTypeCountLabel}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total remaining</p>
              <p className="text-sm font-semibold text-foreground">
                {data.totalRemainingDays} days
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border">
            <div className="min-w-[760px]">
              <div className="grid grid-cols-[minmax(0,1.4fr)_repeat(5,minmax(0,0.9fr))] gap-3 border-b border-border bg-muted/30 px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                <span>Leave type</span>
                <span>Allocated</span>
                <span>Carry forward</span>
                <span>Used</span>
                <span>Pending</span>
                <span>Remaining</span>
              </div>

              {rows.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                  No leave balances found for this employee in {data.year}.
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {rows.map((balance) => {
                    const remainingDays = computeRemainingDays(balance)

                    return (
                      <div
                        key={balance.id}
                        className="grid grid-cols-[minmax(0,1.4fr)_repeat(5,minmax(0,0.9fr))] items-center gap-3 px-4 py-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className="size-2 shrink-0 rounded-full"
                              style={{ backgroundColor: balance.leaveTypeColor }}
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-foreground">
                                {balance.leaveTypeName}
                              </p>
                              <p className="truncate text-xs text-muted-foreground">
                                {balance.leaveTypeCode}
                              </p>
                            </div>
                          </div>
                        </div>

                        <Input
                          type="number"
                          min={0}
                          step={0.5}
                          value={balance.allocatedDays}
                          readOnly={!isEditable}
                          disabled={!isEditable}
                          onChange={(event) =>
                            updateRow(balance.id, 'allocatedDays', event.target.value)
                          }
                          className="h-8 text-sm"
                        />
                        <Input
                          type="number"
                          min={0}
                          step={0.5}
                          value={balance.carryForwardDays}
                          readOnly={!isEditable}
                          disabled={!isEditable}
                          onChange={(event) =>
                            updateRow(balance.id, 'carryForwardDays', event.target.value)
                          }
                          className="h-8 text-sm"
                        />
                        <Input
                          type="number"
                          min={0}
                          step={0.5}
                          value={balance.usedDays}
                          readOnly={!isEditable}
                          disabled={!isEditable}
                          onChange={(event) =>
                            updateRow(balance.id, 'usedDays', event.target.value)
                          }
                          className="h-8 text-sm"
                        />
                        <span className="text-sm font-medium text-amber-400">
                          {formatPendingDays(balance.pendingDays)}
                        </span>
                        <span
                          className={cn(
                            'text-sm font-medium',
                            remainingDays > 0
                              ? 'text-emerald-500'
                              : remainingDays < 0
                                ? 'text-destructive'
                                : 'text-muted-foreground',
                          )}
                        >
                          {formatRemainingLabel(remainingDays)}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {hasInvalidRemaining ? (
            <p className="text-xs text-destructive">
              One or more rows have invalid values or a negative remaining balance.
            </p>
          ) : null}
        </div>
      ) : null}
      </CommonDrawer>

      <ConfirmDialog
        open={discardConfirmOpen}
        title="Discard unsaved changes?"
        message="You have unsaved leave balance changes. Close without saving?"
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        variant="destructive"
        onConfirm={handleConfirmDiscard}
        onCancel={() => setDiscardConfirmOpen(false)}
      />
    </>
  )
}

export function buildDrawerData(
  summary: {
    userId: string
    fullName: string
    employeeCode?: string
    departmentId?: string
    year: number
    totalRemainingDays: number
    initials: string
  },
  balances: EmployeeBalanceDrawerData['balances'],
): EmployeeBalanceDrawerData {
  return {
    ...summary,
    balances,
    leaveTypeCountLabel: `${balances.length} leave type${balances.length === 1 ? '' : 's'}`,
  }
}
