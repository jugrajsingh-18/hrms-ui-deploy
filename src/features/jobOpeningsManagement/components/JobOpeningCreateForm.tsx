import { memo, useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { Field, FieldLabel } from '@/shared/components/ui/field'
import { Input } from '@/shared/components/ui/input'
import { Switch } from '@/shared/components/ui/switch'
import { Button } from '@/shared/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/shared/components/ui/dialog'
import {
  initialJobOpeningForm,
  jobOpeningFormSchema,
  type JobOpeningFormValues,
} from '../schemas/jobOpeningForm.schema'
import { AlertTriangle, Loader2 } from 'lucide-react'

export const JOB_FORM_ID = 'job-form'

export type JobOpeningFormProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  formKey?: string 
  defaultValues?: JobOpeningFormValues
  isSubmitting?: boolean
  onSubmit: (values: JobOpeningFormValues) => void
}

export const JobOpeningForm = memo(function JobOpeningForm({
  open,
  onOpenChange, // Use the new prop
  formKey,
  defaultValues,
  isSubmitting,
  onSubmit,
}: JobOpeningFormProps) {
  const [showUnsavedWarning, setShowUnsavedWarning] = useState(false)
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isDirty },
  } = useForm<JobOpeningFormValues>({
    resolver: zodResolver(jobOpeningFormSchema),
    defaultValues: defaultValues ?? initialJobOpeningForm,
    mode: 'onChange',
  })

  useEffect(() => {
    if (!open){
    setShowUnsavedWarning(false)
     return
    }
      
    reset(defaultValues ?? initialJobOpeningForm)
  }, [open, formKey, reset, defaultValues])

   const handleCloseAttempt = (isOpen: boolean) => {
    if (!isOpen) {
      if (isDirty && !showUnsavedWarning) {
        // First attempt to close with unsaved changes: show warning
        setShowUnsavedWarning(true)
        return
      }
      // Second attempt (or no changes): actually close
      onOpenChange(false)
    } else {
      onOpenChange(isOpen)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleCloseAttempt}>
      <DialogContent className="sm:max-w-150">
        <DialogHeader>
          <DialogTitle>
            {formKey === 'new' ? 'Create New Job Opening' : 'Edit Job Opening'}
          </DialogTitle>
        </DialogHeader>

        <form id={JOB_FORM_ID} onSubmit={handleSubmit(onSubmit)} className="space-y-5 py-4">
          <div className="flex flex-col gap-4">
            <Field className="gap-2">
              <FieldLabel htmlFor="job-title" className="text-xs font-bold">
                Job Title <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                id="job-title"
                placeholder="e.g. Senior React Developer"
                className="h-10"
                aria-invalid={Boolean(errors.name)}
                maxLength={100}
                {...register('name')}
              />
              {errors.name ? <p className="text-xs text-destructive">{errors.name.message}</p> : null}
            </Field>
          </div>

          <Field className="gap-2">
            <FieldLabel htmlFor="job-description" className="text-xs font-bold">
              Description <span className="text-destructive">*</span>
            </FieldLabel>
            <textarea
              id="job-description"
              placeholder="Describe the role, responsibilities, and requirements..."
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 min-h-30"
              aria-invalid={Boolean(errors.description)}
              maxLength={1000}
              {...register('description')}
            />
            {errors.description ? <p className="text-xs text-destructive">{errors.description.message}</p> : null}
          </Field>

          <Controller
            name="isOpen"
            control={control}
            render={({ field }) => (
              <div className="flex items-center gap-3">
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  className="data-checked:bg-emerald-500"
                />
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-foreground">Open for Hiring</span>
                  <span className="text-xs text-muted-foreground">
                    Job posting is visible on career page and hiring boards
                  </span>
                </div>
              </div>
            )}
          />
          {showUnsavedWarning && (
            <div className="rounded-md bg-amber-50 p-3 mt-4 text-sm text-amber-800 flex items-start gap-2 border border-amber-200">
               <AlertTriangle className="size-4 shrink-0 mt-0.5 text-amber-600" />
               <div>
                  <p className="font-semibold text-amber-900">Unsaved changes</p>
                  <p>You have unsaved changes. Are you sure you want to discard them?</p>
               </div>
            </div>
          )}
          <DialogFooter className="pt-4 border-t mt-4">
            <Button type="button"
            className={showUnsavedWarning ? "border-red-200 text-red-600 hover:bg-red-50" : ""}
            variant={showUnsavedWarning ? "outline" : "outline"}  onClick={() => handleCloseAttempt(false)} disabled={isSubmitting}>
             {showUnsavedWarning ? 'Discard Changes' : 'Cancel'}
            </Button>
            <Button type="submit"  className="bg-blue-500 text-white hover:bg-blue-500/90" form={JOB_FORM_ID}  disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isSubmitting 
                ? (formKey === 'new' ? 'Creating...' : 'Updating...') 
                : (formKey === 'new' ? 'Create Job' : 'Update Job')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
})