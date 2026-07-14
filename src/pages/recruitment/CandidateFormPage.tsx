import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { useBeforeUnload, useLocation, useNavigate, useParams } from 'react-router-dom'
import { FileText, Upload, UserRoundPlus, X } from 'lucide-react'

import {
  CANDIDATE_SUB_STATUS_BY_STATUS,
  CandidateStatus,
  CandidateSubStatus,
  useCandidate,
  useCandidateJobOpenings,
  useCreateCandidate,
  useUpdateCandidate,
} from '@/features/recruitment/candidates'
import { candidatesApi } from '@/features/recruitment/candidates/api/candidates'
import {
  candidateFormSchema,
  initialCandidateFormValues,
  type CandidateFormValues,
} from '@/features/recruitment/candidates/schemas/candidateForm.schema'
import {
  normalizeCandidateAdditionalInfo,
  getFileNameFromHeaders,
  getResumeFileName,
  normalizeResumeBlob,
  openBlobInNewTab,
} from '@/features/recruitment/candidates/utils/candidateUi'
import { getApiErrorMessage } from '@/api/hrmsClient'
import { recruitmentRoutes } from '@/routes/paths'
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
import { Field, FieldError, FieldLabel } from '@/shared/components/ui/field'
import { Input } from '@/shared/components/ui/input'
import { SimpleSelect } from '@/shared/components/ui/simple-select'
import { Textarea } from '@/shared/components/ui/textarea'
import { toastService } from '@/shared/services/toast.service'

const MAX_RESUME_SIZE_BYTES = 5 * 1024 * 1024
const ALLOWED_RESUME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]

type CandidateFormPageProps = {
  mode: 'create' | 'edit'
}

type FormSectionProps = {
  title: string
  description?: string
  children: ReactNode
}

type InputFieldProps = {
  id: string
  label: string
  required?: boolean
  error?: string
  children: ReactNode
}

function FormSection({ title, description, children }: FormSectionProps) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        {description ? <p className="mt-1 text-xs text-muted-foreground">{description}</p> : null}
      </div>
      {children}
    </section>
  )
}

function InputField({ id, label, required, error, children }: InputFieldProps) {
  return (
    <Field className="gap-2">
      <FieldLabel htmlFor={id} className="text-[13px] font-medium text-foreground">
        {label}
        {required ? <span className="text-destructive">*</span> : null}
      </FieldLabel>
      {children}
      <FieldError errors={error ? [{ message: error }] : undefined} className="text-xs" />
    </Field>
  )
}

function toFormValues(candidate: {
  name: string
  email: string
  contact: string
  candidateAppliedFor?: string
  experience: string
  currentJobLocation?: string
  noticePeriod?: string
  currentOrganization?: string
  currentCTC?: string
  expectedCTC?: string
  previousPosition?: string
  leadSource: string
  refName?: string
  status?: CandidateStatus
  subStatus?: CandidateSubStatus
  additionalInfo?: string
}): CandidateFormValues {
  return {
    name: candidate.name,
    email: candidate.email,
    contact: candidate.contact,
    candidateAppliedFor: candidate.candidateAppliedFor ?? '',
    experience: candidate.experience ?? '',
    currentJobLocation: candidate.currentJobLocation ?? '',
    noticePeriod: candidate.noticePeriod ?? '',
    currentOrganization: candidate.currentOrganization ?? '',
    currentCTC: candidate.currentCTC ?? '',
    expectedCTC: candidate.expectedCTC ?? '',
    previousPosition: candidate.previousPosition ?? '',
    leadSource: candidate.leadSource,
    refName: candidate.refName ?? '',
    status: candidate.status ?? CandidateStatus.TODO,
    subStatus: candidate.subStatus ?? CandidateSubStatus.TODO,
    additionalInfo: normalizeCandidateAdditionalInfo(candidate.additionalInfo),
  }
}

function formatResumeSize(size: number): string {
  return `${(size / (1024 * 1024)).toFixed(2)} MB`
}

function isValidResumeFile(file: File): boolean {
  return ALLOWED_RESUME_TYPES.includes(file.type)
}

export function CandidateFormPage({ mode }: CandidateFormPageProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { id } = useParams()
  const isEditMode = mode === 'edit'
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [resumeError, setResumeError] = useState<string | null>(null)
  const [showDiscardDialog, setShowDiscardDialog] = useState(false)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const { data: candidate, isLoading: loadingCandidate, error: candidateError } = useCandidate(
    isEditMode ? id : undefined,
  )
  const { data: jobOpenings, isLoading: loadingJobOpenings } = useCandidateJobOpenings()
  const createCandidate = useCreateCandidate()
  const updateCandidate = useUpdateCandidate()
  const returnPath =
    typeof (location.state as { returnTo?: unknown } | null)?.returnTo === 'string'
      ? ((location.state as { returnTo: string }).returnTo ?? '')
      : `${recruitmentRoutes.candidates}${location.search}`

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<CandidateFormValues>({
    resolver: zodResolver(candidateFormSchema),
    defaultValues: initialCandidateFormValues,
    mode: 'onChange',
  })

  const selectedStatus = watch('status')
  const selectedSubStatus = watch('subStatus')

  useEffect(() => {
    if (!candidate) return
    reset(toFormValues(candidate))
  }, [candidate, reset])

  useEffect(() => {
    if (!selectedStatus) return

    const allowedSubStatuses = CANDIDATE_SUB_STATUS_BY_STATUS[selectedStatus] ?? []
    if (!selectedSubStatus || !allowedSubStatuses.includes(selectedSubStatus)) {
      setValue('subStatus', allowedSubStatuses[0], { shouldDirty: true, shouldValidate: true })
    }
  }, [selectedStatus, selectedSubStatus, setValue])

  useEffect(() => {
    if (!candidateError) return
    toastService.error(getApiErrorMessage(candidateError, 'Unable to load candidate'))
    navigate(`${recruitmentRoutes.candidates}${location.search}`, { replace: true })
  }, [candidateError, location.search, navigate])

  const hasUnsavedChanges = useMemo(() => isDirty || Boolean(resumeFile), [isDirty, resumeFile])

  useBeforeUnload(
    useCallback(
      (event) => {
        if (!hasUnsavedChanges) return
        event.preventDefault()
        event.returnValue = true
      },
      [hasUnsavedChanges],
    ),
  )

  const closeForm = useCallback(() => {
    navigate(returnPath)
  }, [navigate, returnPath])

  const isSaving = createCandidate.isPending || updateCandidate.isPending

  const requestClose = useCallback(() => {
    if (isSaving) return
    if (hasUnsavedChanges) {
      setShowDiscardDialog(true)
      return
    }
    closeForm()
  }, [closeForm, hasUnsavedChanges, isSaving])

  const handleResumePick = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleResumeChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0]
    if (!selectedFile) return

    if (selectedFile.size > MAX_RESUME_SIZE_BYTES) {
      setResumeError('Resume must be 5 MB or smaller')
      setResumeFile(null)
      event.target.value = ''
      return
    }

    if (!isValidResumeFile(selectedFile)) {
      setResumeError('Resume must be a PDF, DOC, or DOCX file')
      setResumeFile(null)
      event.target.value = ''
      return
    }

    setResumeError(null)
    setResumeFile(selectedFile)
  }, [])

  const handleOpenCurrentResume = useCallback(async () => {
    if (!candidate?.id || !candidate.filePath) {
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

  const onSubmit = useCallback(
    async (values: CandidateFormValues) => {
      if (resumeError) {
        toastService.error(resumeError)
        return
      }

      const experience = values.experience.trim()
      if (!experience) {
        toastService.error('Experience is required')
        return
      }

      const noticePeriod = (values.noticePeriod ?? '').trim()
      const currentCTC = (values.currentCTC ?? '').trim()
      const expectedCTC = (values.expectedCTC ?? '').trim()

      if (isEditMode) {
        if (!id) {
          toastService.error('Candidate id is required')
          return
        }

        await updateCandidate.mutateAsync({
          id,
          data: {
            name: values.name.trim(),
            email: values.email.trim(),
            contact: values.contact.trim(),
            candidateAppliedFor: values.candidateAppliedFor?.trim() || null,
            experience,
            currentJobLocation: values.currentJobLocation?.trim() || null,
            noticePeriod: noticePeriod || null,
            currentOrganization: values.currentOrganization?.trim() || null,
            currentCTC: currentCTC || null,
            expectedCTC: expectedCTC || null,
            previousPosition: values.previousPosition?.trim() || null,
            leadSource: values.leadSource?.trim() || null,
            refName: values.refName?.trim() || null,
            status: values.status ?? null,
            subStatus: values.subStatus ?? null,
            additionalInfo: values.additionalInfo?.trim() || null,
            file: resumeFile,
          },
        })
      } else {
        if (!resumeFile) {
          toastService.error('Resume is required')
          return
        }

        await createCandidate.mutateAsync({
          name: values.name.trim(),
          email: values.email.trim(),
          contact: values.contact.trim(),
          candidateAppliedFor: values.candidateAppliedFor?.trim(),
          experience,
          currentJobLocation: values.currentJobLocation?.trim() || undefined,
          noticePeriod: noticePeriod || undefined,
          currentOrganization: values.currentOrganization?.trim() || undefined,
          currentCTC: currentCTC || undefined,
          expectedCTC: expectedCTC || undefined,
          previousPosition: values.previousPosition?.trim() || undefined,
          leadSource: values.leadSource?.trim() || undefined,
          refName: values.refName?.trim() || undefined,
          additionalInfo: values.additionalInfo?.trim() || undefined,
          file: resumeFile,
        })
      }

      closeForm()
    },
    [closeForm, createCandidate, id, isEditMode, resumeError, resumeFile, updateCandidate],
  )

  if (loadingCandidate && isEditMode) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="size-12 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
      </div>
    )
  }

  return (
    <>
      <Dialog open onOpenChange={(open) => (!open ? requestClose() : undefined)}>
        <DialogContent
          showCloseButton={false}
          className="h-[min(820px,calc(100vh-2rem))] w-[min(1120px,calc(100vw-2rem))] max-h-[calc(100vh-2rem)] max-w-none overflow-hidden border-border bg-background p-0 text-foreground sm:max-w-[min(1120px,calc(100vw-2rem))]"
        >
          <DialogHeader className="border-b border-border bg-card px-6 py-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 items-start gap-4">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-orange-500 text-white">
                  <UserRoundPlus className="size-5" />
                </div>
                <div className="min-w-0">
                  <DialogTitle className="text-2xl font-semibold text-foreground">
                    {isEditMode ? 'Edit Candidate' : 'Add Candidate'}
                  </DialogTitle>
                  <DialogDescription className="mt-1 text-sm text-muted-foreground">
                    {isEditMode
                      ? 'Update candidate information and recruitment details.'
                      : 'Create a candidate using the HRMS candidate contract.'}
                  </DialogDescription>
                </div>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="rounded-xl border border-border bg-background hover:bg-muted"
                onClick={requestClose}
                disabled={isSaving}
              >
                <X className="size-4" />
              </Button>
            </div>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="flex h-full min-h-0 flex-col">
            <div className="scroll-container overflow-y-auto px-6 py-6">
              <div className="space-y-6">
                <FormSection title="Basic Information" description="Add the candidate's primary details.">
                  <div className="grid gap-4 md:grid-cols-2">
                    <InputField id="candidate-name" label="Candidate Name" required error={errors.name?.message}>
                      <Input id="candidate-name" placeholder="Enter candidate name" className="h-11 rounded-xl bg-background" {...register('name')} />
                    </InputField>

                    <InputField id="candidate-email" label="Email" required error={errors.email?.message}>
                      <Input id="candidate-email" type="email" placeholder="Enter email address" className="h-11 rounded-xl bg-background" {...register('email')} />
                    </InputField>

                    <InputField id="candidate-contact" label="Contact Number" required error={errors.contact?.message}>
                      <Input id="candidate-contact" placeholder="Enter contact number" className="h-11 rounded-xl bg-background" {...register('contact')} />
                    </InputField>

                    <InputField id="candidate-applied-for" label="Applied For" error={errors.candidateAppliedFor?.message}>
                      <Controller
                        control={control}
                        name="candidateAppliedFor"
                        render={({ field }) => (
                          <SimpleSelect
                            className="w-full"
                            value={field.value ?? ''}
                            onChange={field.onChange}
                            disabled={loadingJobOpenings}
                            placeholder={
                              loadingJobOpenings ? 'Loading openings...' : 'Select a job opening'
                            }
                            options={[
                              {
                                value: '',
                                label: loadingJobOpenings
                                  ? 'Loading openings...'
                                  : 'Select a job opening',
                              },
                              ...(jobOpenings?.items ?? []).map((opening) => ({
                                value: opening.id,
                                label: opening.name,
                              })),
                            ]}
                          />
                        )}
                      />
                    </InputField>

                    <InputField id="current-job-location" label="Current Job Location" required error={errors.currentJobLocation?.message}>
                      <Input id="current-job-location" placeholder="Enter current location" className="h-11 rounded-xl bg-background" {...register('currentJobLocation')} />
                    </InputField>

                    <InputField id="current-organization" label="Current Organization" required error={errors.currentOrganization?.message}>
                      <Input id="current-organization" placeholder="Enter current organization" className="h-11 rounded-xl bg-background" {...register('currentOrganization')} />
                    </InputField>

                    <InputField id="previous-position" label="Previous Position" error={errors.previousPosition?.message}>
                      <Input id="previous-position" placeholder="Enter previous position" className="h-11 rounded-xl bg-background" {...register('previousPosition')} />
                    </InputField>

                    <InputField id="experience" label="Experience (Years)" required error={errors.experience?.message}>
                      <Input id="experience" inputMode="decimal" placeholder="e.g. 4.5" className="h-11 rounded-xl bg-background" {...register('experience')} />
                    </InputField>
                  </div>
                </FormSection>

                <FormSection title="Compensation & Availability" description="Capture package and joining expectations.">
                  <div className="grid gap-4 md:grid-cols-2">
                    <InputField id="notice-period" label="Notice Period" required error={errors.noticePeriod?.message}>
                      <Input id="notice-period" inputMode="decimal" placeholder="e.g. 30" className="h-11 rounded-xl bg-background" {...register('noticePeriod')} />
                    </InputField>

                    <InputField id="current-ctc" label="Current CTC" required error={errors.currentCTC?.message}>
                      <Input id="current-ctc" inputMode="decimal" placeholder="e.g. 12" className="h-11 rounded-xl bg-background" {...register('currentCTC')} />
                    </InputField>

                    <InputField id="expected-ctc" label="Expected CTC" required error={errors.expectedCTC?.message}>
                      <Input id="expected-ctc" inputMode="decimal" placeholder="e.g. 15" className="h-11 rounded-xl bg-background" {...register('expectedCTC')} />
                    </InputField>
                  </div>
                </FormSection>

                <FormSection title="Other Fields" description="Add supporting recruitment details and notes.">
                  <div className="grid gap-4 md:grid-cols-2">
                    <InputField id="lead-source" label="Lead Source" error={errors.leadSource?.message}>
                      <Input id="lead-source" placeholder="Enter lead source" className="h-11 rounded-xl bg-background" {...register('leadSource')} />
                    </InputField>

                    <InputField id="ref-name" label="Referral Name" error={errors.refName?.message}>
                      <Input id="ref-name" placeholder="Enter referral name" className="h-11 rounded-xl bg-background" {...register('refName')} />
                    </InputField>

                    <div className="md:col-span-2">
                      <InputField id="additional-info" label="Additional Information" error={errors.additionalInfo?.message}>
                        <Textarea id="additional-info" placeholder="Add notes or interview context" className="min-h-28 rounded-2xl bg-background" {...register('additionalInfo')} />
                      </InputField>
                    </div>
                  </div>
                </FormSection>

                <FormSection title="Resume *" description={isEditMode ? 'Open the current resume or upload a new file to replace it.' : 'Create requires a resume file.'}>
                  <div className="rounded-2xl border border-dashed border-border bg-muted/25 p-4">
                    <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleResumeChange} />

                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div className="flex items-start gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300">
                          <FileText className="size-5" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {resumeFile
                              ? resumeFile.name
                              : isEditMode
                                ? getResumeFileName(candidate ?? { filePath: undefined, name: 'Resume unavailable' })
                                : 'Upload candidate resume'}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {isEditMode ? 'Current resume will remain unchanged until you upload a replacement. ' : ''}
                            PDF, DOC, or DOCX up to 5 MB.
                            {resumeFile ? ` Current file size: ${formatResumeSize(resumeFile.size)}.` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {isEditMode && candidate?.filePath ? (
                          <Button type="button" variant="outline" onClick={handleOpenCurrentResume}>
                            <FileText className="size-4" />
                            Open Current Resume
                          </Button>
                        ) : null}
                        <Button type="button" variant="outline" onClick={handleResumePick}>
                          <Upload className="size-4" />
                          {resumeFile ? 'Replace Resume' : 'Upload Resume'}
                        </Button>
                      </div>
                    </div>
                  </div>
                  {resumeError ? <p className="mt-2 text-xs text-destructive">{resumeError}</p> : null}
                  {isEditMode && !resumeFile ? <p className="mt-2 text-xs text-muted-foreground">Leave this section unchanged if you do not want to replace the existing resume.</p> : null}
                </FormSection>
              </div>
            </div>

            <DialogFooter className="border-t border-border bg-card px-6 pt-4 pb-6 sm:justify-end">
              <div className="flex items-center gap-3">
                <Button type="button" variant="outline" onClick={requestClose} disabled={isSaving}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-blue-600 text-white hover:bg-blue-600/90 dark:bg-blue-500 dark:hover:bg-blue-500/90" disabled={isSaving}>
                  {isSaving ? (isEditMode ? 'Updating...' : 'Creating...') : isEditMode ? 'Update Candidate' : 'Create Candidate'}
                </Button>
              </div>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={showDiscardDialog}
        title="Discard changes?"
        message="You have unsaved candidate changes. Leaving now will discard them."
        confirmLabel="Discard"
        cancelLabel="Keep Editing"
        loading={false}
        onConfirm={() => {
          setShowDiscardDialog(false)
          closeForm()
        }}
        onCancel={() => setShowDiscardDialog(false)}
      />
    </>
  )
}
