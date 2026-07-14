import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { AxiosError } from 'axios'
import { ArrowRight, BriefcaseBusiness, ChevronRight, ExternalLink, Mail, Pencil, Shield, UserRound } from 'lucide-react'

import {
  CANDIDATE_SUB_STATUS_BY_STATUS,
  CandidateSubStatus,
  useBoardAssignees,
  useCandidate,
  useCandidateBoards,
  useCandidateUsers,
  useMoveCandidatesToBoard,
  useReplaceCandidateSecureAccess,
  useUpdateCandidate,
  useUpdateCandidateAssignees,
} from '@/features/recruitment/candidates'
import { useAuth } from '@/features/auth'
import { candidatesApi } from '@/features/recruitment/candidates/api/candidates'
import { CandidateAccessDialog, CandidateAssignmentDialog, MoveCandidatesToBoardDialog } from '@/pages/recruitment/CandidateManagementDialogs'
import { CandidateActivityComments } from '@/features/recruitment/candidates/components/CandidateActivityComments'
import { recruitmentRoutes } from '@/routes/paths'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { SimpleSelect } from '@/shared/components/ui/simple-select'
import { toastService } from '@/shared/services/toast.service'
import {
  formatCtc,
  formatDateTime,
  formatExperience,
  formatNoticePeriod,
  getAuditActorName,
  getCandidateAppliedForLabel,
  getFileNameFromHeaders,
  getCandidateInitials,
  getResumeFileName,
  getStatusBadgeClassName,
  getUserDisplayName,
  getUserOptionColorClassName,
  normalizeCandidateAdditionalInfo,
  normalizeResumeBlob,
  openBlobInNewTab,
} from '@/features/recruitment/candidates/utils/candidateUi'
import { getApiErrorMessage } from '@/api/hrmsClient'

type DetailRowProps = {
  label: string
  value: string
}

function DetailRow({ label, value }: DetailRowProps) {
  return (
    <div className="border-b border-border/80 py-3">
      <p className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">{label}</p>
      <p className="mt-1 text-base font-semibold text-foreground">{value}</p>
    </div>
  )
}

function AssigneeChip({ assignee }: { assignee: { id: string; name?: string } }) {
  const name = assignee.name || assignee.id

  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-2.5 py-1.5 text-sm font-medium text-foreground">
      <span className={`flex size-5 items-center justify-center rounded-full text-[10px] font-bold ${getUserOptionColorClassName(assignee.id)}`}>
        {getCandidateInitials(name)}
      </span>
      {name}
    </span>
  )
}

function BreadcrumbLink({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="transition-colors hover:text-foreground">
      {children}
    </button>
  )
}

export function CandidateDetailsPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { id } = useParams()
  const { data: candidate, isLoading, error } = useCandidate(id)
  const { data: users = [] } = useCandidateUsers()
  const { data: boards } = useCandidateBoards()
  const updateCandidateAssignees = useUpdateCandidateAssignees()
  const updateCandidate = useUpdateCandidate()
  const moveCandidatesToBoard = useMoveCandidatesToBoard()
  const replaceCandidateSecureAccess = useReplaceCandidateSecureAccess()
  const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false)
  const [accessDialogOpen, setAccessDialogOpen] = useState(false)
  const [moveDialogOpen, setMoveDialogOpen] = useState(false)
  const [selectedAssigneeIds, setSelectedAssigneeIds] = useState<string[]>([])
  const [selectedAccessIds, setSelectedAccessIds] = useState<string[]>([])
  const [selectedBoardId, setSelectedBoardId] = useState('')
  const [selectedBoardAssigneeIds, setSelectedBoardAssigneeIds] = useState<string[]>([])
  const [selectedSubStatus, setSelectedSubStatus] = useState<CandidateSubStatus | ''>('')

  useEffect(() => {
    if (!error) return
    toastService.error(getApiErrorMessage(error, 'Unable to load candidate details'))
  }, [error])

  useEffect(() => {
    if (!candidate) return
    setSelectedAssigneeIds(candidate.assignees.map((assignee) => assignee.id))
  }, [candidate])

  useEffect(() => {
    setSelectedSubStatus(candidate?.subStatus ?? '')
  }, [candidate?.subStatus])

  const assignmentInheritedUsers = useMemo(() => candidate?.assignees ?? [], [candidate?.assignees])
  const currentBoard = candidate?.boards?.[0]
  const { data: currentBoardAssignees } = useBoardAssignees(currentBoard?.id)
  const { data: selectedBoardAssignees, isLoading: selectedBoardAssigneesLoading } = useBoardAssignees(
    selectedBoardId || undefined,
  )
  const boardOptions = useMemo(
    () =>
      (boards?.items ?? []).map((board) => ({
        id: board.id,
        name: board.name,
      })),
    [boards?.items],
  )
  const moveBoardAssigneeOptions = useMemo(
    () =>
      (selectedBoardAssignees?.items ?? []).map((assignee) => ({
        id: assignee.userId,
        name: assignee.userName,
      })),
    [selectedBoardAssignees?.items],
  )
  const secureAccessUsers = useMemo(() => {
    const boardAssigneeOptions = (currentBoardAssignees?.items ?? []).map((assignee) => ({
      id: assignee.userId,
      name: assignee.userName,
    }))
    const superAdminOptions = users
      .filter((user) => user.isSuperAdmin)
      .map((user) => ({ id: user.id, name: getUserDisplayName(user) }))

    return [...new Map([...boardAssigneeOptions, ...superAdminOptions].map((user) => [user.id, user])).values()]
  }, [currentBoardAssignees?.items, users])

  const assignmentDialogUsers = useMemo(
    () =>
      (currentBoardAssignees?.items ?? []).map((assignee) => ({
        id: assignee.userId,
        name: assignee.userName,
      })),
    [currentBoardAssignees?.items],
  )
  const canViewSecureCandidateDetails = useMemo(() => {
    if (!user?.id || !candidate) {
      return false
    }

    const hasBoardSecureAccess = (currentBoardAssignees?.items ?? []).some(
      (assignee) => assignee.userId === user.id && assignee.hasSecureAccess,
    )
    const hasDirectAccess = candidate.candidateAccess.some((assignee) => assignee.id === user.id)

    return Boolean(user.isSuperAdmin || hasBoardSecureAccess || hasDirectAccess)
  }, [candidate, currentBoardAssignees?.items, user?.id, user?.isSuperAdmin])
  const subStatusOptions = useMemo(() => {
    if (!candidate?.status) return []
    return CANDIDATE_SUB_STATUS_BY_STATUS[candidate.status] ?? []
  }, [candidate?.status])
  const normalizedAdditionalInfo = useMemo(
    () => normalizeCandidateAdditionalInfo(candidate?.additionalInfo),
    [candidate?.additionalInfo],
  )
  const candidatesListingPath = `${recruitmentRoutes.candidates}${location.search}`
  const handleOpenResume = useCallback(async () => {
    if (!candidate?.filePath) {
      toastService.info('No resume uploaded for this candidate yet.')
      return
    }

    try {
      const response = await candidatesApi.getResume(candidate.id)
      const contentTypeHeader = response.headers['content-type'] || response.headers['Content-Type']
      const fileName = getFileNameFromHeaders(response.headers, getResumeFileName(candidate))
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
  }, [candidate])

  const handleOpenAssignmentDialog = useCallback(() => {
    if (!candidate) return
    const boardAssigneeIds = new Set(
      (currentBoardAssignees?.items ?? []).map((assignee) => assignee.userId),
    )
    setSelectedAssigneeIds(
      candidate.assignees.map((assignee) => assignee.id).filter((id) => boardAssigneeIds.has(id)),
    )
    setAssignmentDialogOpen(true)
  }, [candidate, currentBoardAssignees?.items])

  const handleSaveAssignment = useCallback(async () => {
    if (!candidate) return
    if (!currentBoard?.id) {
      toastService.error('Candidate is not linked to a board yet')
      return
    }
    if (selectedAssigneeIds.length === 0) {
      toastService.error('Please assign at least one recruiter')
      return
    }

    await updateCandidateAssignees.mutateAsync({
      candidateId: candidate.id,
      data: {
        boardId: currentBoard.id,
        userIds: selectedAssigneeIds,
      },
    })
    setAssignmentDialogOpen(false)
  }, [candidate, currentBoard?.id, selectedAssigneeIds, updateCandidateAssignees])

  const handleOpenAccessDialog = useCallback(() => {
    setSelectedAccessIds(candidate?.candidateAccess.map((assignee) => assignee.id) ?? [])
    setAccessDialogOpen(true)
  }, [candidate?.candidateAccess])

  const handleOpenMoveDialog = useCallback(() => {
    if (!candidate) return

    setSelectedBoardId(currentBoard?.id ?? '')
    setSelectedBoardAssigneeIds(candidate.assignees.map((assignee) => assignee.id))
    setMoveDialogOpen(true)
  }, [candidate, currentBoard?.id])

  const handleBoardChange = useCallback((boardId: string) => {
    setSelectedBoardId(boardId)
    setSelectedBoardAssigneeIds([])
  }, [])

  const handleSaveAccess = useCallback(async () => {
    if (!candidate) return

    await replaceCandidateSecureAccess.mutateAsync({
      candidateId: candidate.id,
      userIds: selectedAccessIds,
    })
    setAccessDialogOpen(false)
    setSelectedAccessIds([])
  }, [candidate, replaceCandidateSecureAccess, selectedAccessIds])

  const handleMoveCandidateToBoard = useCallback(async () => {
    if (!candidate) return

    if (!selectedBoardId) {
      toastService.error('Please select a board')
      return
    }

    if (selectedBoardAssigneeIds.length === 0) {
      toastService.error('Please select at least one assignee')
      return
    }

    await moveCandidatesToBoard.mutateAsync({
      candidateIds: [candidate.id],
      boardId: selectedBoardId,
      userIds: selectedBoardAssigneeIds,
      candidates: [
        {
          id: candidate.id,
          status: candidate.status,
          subStatus: candidate.subStatus,
        },
      ],
    })

    setMoveDialogOpen(false)
    setSelectedBoardAssigneeIds([])
  }, [candidate, moveCandidatesToBoard, selectedBoardAssigneeIds, selectedBoardId])

  const handleSaveSubStatus = useCallback(async () => {
    if (!candidate) return
    if (!selectedSubStatus) {
      toastService.error('Please select a sub status')
      return
    }
    if (selectedSubStatus === candidate.subStatus) {
      return
    }

    await updateCandidate.mutateAsync({
      id: candidate.id,
      data: {
        subStatus: selectedSubStatus,
      },
    })
  }, [candidate, selectedSubStatus, updateCandidate])

  if (isLoading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="size-12 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
      </div>
    )
  }

  if (!candidate) {
    const notFound = error instanceof AxiosError && error.response?.status === 404

    return (
      <div className="space-y-5">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <BreadcrumbLink onClick={() => navigate(candidatesListingPath)}>Recruitment</BreadcrumbLink>
          <ChevronRight className="size-4" />
          <BreadcrumbLink onClick={() => navigate(candidatesListingPath)}>Candidates</BreadcrumbLink>
          <ChevronRight className="size-4" />
          <span className="font-medium text-foreground">Candidate Details</span>
        </div>

        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-4 py-14 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <UserRound className="size-5" />
            </span>
            <div className="space-y-1">
              <p className="text-lg font-semibold text-foreground">{notFound ? 'Candidate not found' : 'Unable to load candidate'}</p>
              <p className="text-sm text-muted-foreground">
                {notFound ? 'The requested candidate record could not be located.' : 'Please try again or return to the listing page.'}
              </p>
            </div>
            <Button variant="outline" onClick={() => navigate(candidatesListingPath)}>
              Back to Candidates
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-5">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <BreadcrumbLink onClick={() => navigate(candidatesListingPath)}>Recruitment</BreadcrumbLink>
          <ChevronRight className="size-4" />
          <BreadcrumbLink onClick={() => navigate(candidatesListingPath)}>Candidates</BreadcrumbLink>
          <ChevronRight className="size-4" />
          <span className="font-medium text-foreground">{candidate.name}</span>
        </div>

        <Card className="border-border bg-card">
          <CardContent className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <span className="flex size-13 shrink-0 items-center justify-center rounded-full bg-teal-500 text-lg font-bold text-white">
                {getCandidateInitials(candidate.name)}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-2xl font-bold text-foreground">{candidate.name}</h1>
                  <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusBadgeClassName(candidate.status)}`}>
                    {candidate.status || '-'}
                  </span>
                  <span className="inline-flex rounded-full bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-300">
                    {candidate.subStatus || '-'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button variant="outline" onClick={handleOpenMoveDialog}>
                <ArrowRight className="size-4" />
                Move To Board
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  navigate(
                    `${recruitmentRoutes.candidateEdit.replace(':id', candidate.id)}${location.search}`,
                    {
                      state: {
                        returnTo: `${recruitmentRoutes.candidateDetail.replace(':id', candidate.id)}${location.search}`,
                      },
                    },
                  )
                }
              >
                <Pencil className="size-4" />
                Edit Candidate
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.9fr)_320px]">
          <div className="space-y-5">
            <Card className="border-border bg-card">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-xl">
                  <span className="text-orange-500">
                    <UserRound className="size-5" />
                  </span>
                  Candidate Profile
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-x-7 gap-y-1 md:grid-cols-2">
                  <DetailRow label="Email" value={candidate.email} />
                  <DetailRow label="Contact" value={candidate.contact} />
                  <DetailRow label="Applied For" value={getCandidateAppliedForLabel(candidate)} />
                  <DetailRow label="Lead Source" value={candidate.refName ? `${candidate.leadSource} · ${candidate.refName}` : candidate.leadSource} />
                  <DetailRow label="Current Location" value={candidate.currentJobLocation || '-'} />
                  <DetailRow label="Current Organisation" value={candidate.currentOrganization || '-'} />
                  <DetailRow label="Previous Position" value={candidate.previousPosition || '-'} />
                  <DetailRow label="Experience" value={formatExperience(candidate.experience)} />
                  {normalizedAdditionalInfo ? <DetailRow label="Additional Information" value={normalizedAdditionalInfo} /> : null}
                </div>

                <div className="rounded-xl border border-border bg-background p-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rose-500 text-xs font-bold text-white">
                        PDF
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{getResumeFileName(candidate)}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {candidate.filePath ? `Updated ${formatDateTime(candidate.updatedAt)}` : 'Resume unavailable for this candidate.'}
                        </p>
                      </div>
                    </div>

                    <Button variant="outline" onClick={handleOpenResume}>
                      <ExternalLink className="size-4" />
                      Open Resume
                    </Button>
                  </div>
                </div>

              </CardContent>
            </Card>

            {canViewSecureCandidateDetails ? (
              <Card className="border-border bg-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-xl">Other Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-x-7 gap-y-1 md:grid-cols-3">
                    <DetailRow label="Notice Period" value={formatNoticePeriod(candidate.noticePeriod)} />
                    <DetailRow label="Current CTC" value={formatCtc(candidate.currentCTC)} />
                    <DetailRow label="Expected CTC" value={formatCtc(candidate.expectedCTC)} />
                  </div>
                </CardContent>
              </Card>
            ) : null}

            <CandidateActivityComments candidateId={candidate.id} users={users} />
          </div>

          <div className="space-y-5">
            <Card className="border-border bg-card">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-xl">
                  <span className="text-orange-500">
                    <Pencil className="size-5" />
                  </span>
                  Sub Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 pb-5">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">Current Status</p>
                  <p className="mt-1 text-sm text-foreground">{candidate.status || '-'}</p>
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">Sub Status</p>
                  <SimpleSelect
                    className="w-full"
                    value={selectedSubStatus}
                    onChange={(value) => setSelectedSubStatus(value as CandidateSubStatus)}
                    disabled={updateCandidate.isPending || subStatusOptions.length === 0}
                    placeholder="Select sub status"
                    options={[
                      { value: '', label: 'Select sub status' },
                      ...subStatusOptions.map((subStatus) => ({
                        value: subStatus,
                        label: subStatus,
                      })),
                    ]}
                  />
                </div>

                <div className="pt-1">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={handleSaveSubStatus}
                    disabled={
                      updateCandidate.isPending ||
                      !selectedSubStatus ||
                      selectedSubStatus === (candidate.subStatus ?? '')
                    }
                  >
                    <Pencil className="size-4" />
                    {updateCandidate.isPending ? 'Saving...' : 'Update Sub Status'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border bg-card">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-xl">
                  <span className="text-orange-500">
                    <BriefcaseBusiness className="size-5" />
                  </span>
                  Assignment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">Board</p>
                  <p className="mt-1.5 text-lg font-semibold text-foreground">{currentBoard?.name || 'No board assigned'}</p>
                </div>

                <div>
                  <p className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">Assigned Recruiters</p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {candidate.assignees.length > 0 ? (
                      candidate.assignees.map((assignee) => <AssigneeChip key={assignee.id} assignee={assignee} />)
                    ) : (
                      <p className="text-sm text-muted-foreground">No recruiters assigned yet.</p>
                    )}
                  </div>
                </div>

                <Button variant="outline" className="w-full" onClick={handleOpenAssignmentDialog} disabled={!currentBoard?.id}>
                  <Pencil className="size-4" />
                  Manage Assignment
                </Button>
              </CardContent>
            </Card>

            {canViewSecureCandidateDetails ? (
              <Card className="border-border bg-card">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <span className="text-orange-500">
                      <Shield className="size-5" />
                    </span>
                    Secure Access
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {candidate.candidateAccess.length > 0 ? (
                        candidate.candidateAccess.map((assignee) => <AssigneeChip key={`direct-${assignee.id}`} assignee={assignee} />)
                      ) : (
                        <p className="text-sm text-muted-foreground">No direct users granted yet.</p>
                      )}
                    </div>
                  </div>

                  <Button variant="outline" className="w-full" onClick={handleOpenAccessDialog}>
                    <Mail className="size-4" />
                    Manage Access
                  </Button>
                </CardContent>
              </Card>
            ) : null}
          </div>
        </div>
      </div>

      <CandidateAssignmentDialog
        open={assignmentDialogOpen}
        title="Manage Assignment"
        description={candidate.name}
        actionLabel="Save"
        selectedAssigneeIds={selectedAssigneeIds}
        users={assignmentDialogUsers}
        loading={updateCandidateAssignees.isPending}
        helperText={`${assignmentDialogUsers.length} users available - board assignees only`}
        onSelectedAssigneeIdsChange={setSelectedAssigneeIds}
        onClose={() => setAssignmentDialogOpen(false)}
        onSubmit={handleSaveAssignment}
      />

      <CandidateAccessDialog
        open={accessDialogOpen}
        title="Manage Candidate Access"
        description={candidate.name}
        selectedAccessIds={selectedAccessIds}
        users={secureAccessUsers}
        loading={replaceCandidateSecureAccess.isPending}
        helperText={`${secureAccessUsers.length} users available - board assignees and superadmins only`}
        infoMessage="These are direct grants for this candidate. Saving replaces the full direct-access list, while board inheritance remains managed separately."
        actionLabel="Save Access"
        onSelectedAccessIdsChange={setSelectedAccessIds}
        onClose={() => setAccessDialogOpen(false)}
        onSubmit={handleSaveAccess}
      />

      <MoveCandidatesToBoardDialog
        open={moveDialogOpen}
        selectedCount={1}
        boards={boardOptions}
        selectedBoardId={selectedBoardId}
        availableAssignees={moveBoardAssigneeOptions}
        selectedAssigneeIds={selectedBoardAssigneeIds}
        loading={moveCandidatesToBoard.isPending}
        assigneesLoading={selectedBoardAssigneesLoading}
        onSelectedBoardIdChange={handleBoardChange}
        onSelectedAssigneeIdsChange={setSelectedBoardAssigneeIds}
        onClose={() => setMoveDialogOpen(false)}
        onSubmit={handleMoveCandidateToBoard}
      />
    </>
  )
}
