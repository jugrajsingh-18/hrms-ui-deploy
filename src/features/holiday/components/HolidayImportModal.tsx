import { memo, useEffect, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Upload, Download, FileSpreadsheet, Info } from 'lucide-react'
import { cn } from '@/shared/utils'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { Button } from '@/shared/components/ui/button'
import { Field, FieldLabel } from '@/shared/components/ui/field'
import {
  holidayImportSchema,
  initialHolidayImportForm,
  type HolidayImportFormValues,
} from '../schemas/holidayImport.schema'
import { HolidayImportRecord, parseHolidayFile } from '../utils/holidayImport.utils'

export type HolidayImportModalProps = {
  open: boolean
  loading?: boolean
  onClose: () => void
  onSubmit: (rows: HolidayImportRecord[], file: File) => void | Promise<void>
}

export const HolidayImportModal = memo(function HolidayImportModal({
  open,
  loading = false,
  onClose,
  onSubmit,
}: HolidayImportModalProps) {
  const {
    control,
    reset,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<HolidayImportFormValues>({
    resolver: zodResolver(holidayImportSchema),
    defaultValues: initialHolidayImportForm,
    mode: 'onChange',
  })
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [parseError, setParseError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return

    reset(initialHolidayImportForm)

    setParseError(null)
  }, [open, reset])

  //handle File
  const handleFiles = (files: FileList | null, onChange: (file: File | undefined) => void) => {
    if (!files?.length) return

    onChange(files[0])
  }

  const openFilePicker = () => {
    if (!loading) {
      fileInputRef.current?.click()
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openFilePicker()
    }
  }

  const handleFormSubmit = async (values: HolidayImportFormValues) => {
    setParseError(null)
    try {
      const rows = await parseHolidayFile(values.file)
      await onSubmit(rows, values.file)
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'Failed to parse the file.')
    }
  }

  //Drag and Drop Events
  const handleDragEnter = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
  }

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
  }

  const handleBrowseClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation()
    openFilePicker()
  }

  //Dowload template added in public
  const handleDownloadTemplate = () => {
    const link = document.createElement('a')

    link.href = '/holiday-import-template.xlsx'
    link.download = 'holiday-import-template.xlsx'
    link.click()
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!value) onClose()
      }}
    >
      <DialogContent className="sm:max-w-xl">
        <DialogHeader className="-mx-4 border-b border-border px-6 pb-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-500/15 p-3">
              <Upload className="size-5 text-blue-500" />
            </div>

            <div>
              <DialogTitle>Bulk Import Holidays</DialogTitle>

              <DialogDescription>
                Upload a CSV or Excel file to create holidays in bulk.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Form  */}
        <form
          id="holiday-import-form"
          onSubmit={handleSubmit(handleFormSubmit)}
          className="space-y-3"
        >
          {/* File Controller  */}
          <Controller
            name="file"
            control={control}
            render={({ field }) => {
              const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
                event.preventDefault()
                setIsDragging(false)
                handleFiles(event.dataTransfer.files, field.onChange)
              }

              const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
                handleFiles(event.target.files, field.onChange)
              }

              const handleRemoveFile = () => {
                field.onChange(undefined)
              }
              return (
                <Field className="gap-3">
                  <FieldLabel className="text-xs font-bold">
                    Holiday File <span className="text-destructive">*</span>
                  </FieldLabel>

                  <div
                    role="button"
                    tabIndex={0}
                    onClick={openFilePicker}
                    onKeyDown={handleKeyDown}
                    onDragEnter={handleDragEnter}
                    onDragLeave={handleDragLeave}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    className={cn(
                      'cursor-pointer rounded-2xl border-2 border-dashed px-6 py-5 min-h-24 transition-all duration-200',
                      isDragging
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/60 hover:bg-muted/30',
                    )}
                  >
                    <input
                      ref={fileInputRef}
                      hidden
                      type="file"
                      accept=".csv,.xls,.xlsx"
                      disabled={loading}
                      onChange={handleInputChange}
                    />

                    <div className="flex h-full items-center justify-between gap-6">
                      <div className="flex items-center gap-5">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted">
                          <Upload className="size-6 text-primary" />
                        </div>

                        <div className="space-y-1">
                          <p className="text-base font-semibold">Upload CSV or XLSX (Max 5 MB)</p>

                          <p className="text-sm text-muted-foreground">
                            Drag & drop your file here or click to browse.
                          </p>
                        </div>
                      </div>

                      {/* Browse btn  */}
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-10 min-w-24"
                        onClick={handleBrowseClick}
                      >
                        Browse
                      </Button>
                    </div>
                  </div>

                  {field.value && (
                    <div className="flex items-center justify-between rounded-xl border bg-muted/30 px-4 py-3">
                      <div className="flex items-center gap-3">
                        <FileSpreadsheet className="size-6 text-emerald-500" />

                        <div>
                          <p className="font-medium">{field.value.name}</p>

                          <p className="text-xs text-muted-foreground">
                            {(field.value.size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                      </div>

                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        onClick={handleRemoveFile}
                      >
                        ✕
                      </Button>
                    </div>
                  )}

                  {errors.file && <p className="text-xs text-destructive">{errors.file.message}</p>}
                </Field>
              )
            }}
          />

          {parseError && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-3">
              <p className="text-sm font-medium text-destructive">Import failed</p>
              <pre className="mt-1 whitespace-pre-wrap text-xs text-destructive/80 font-sans">
                {parseError}
              </pre>
            </div>
          )}

          {/* Dowloaded box  */}
          <div className="flex items-center gap-3 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
            <Info className="mt-0.5 size-4 shrink-0 text-blue-500" />

            <div className="flex w-full items-center justify-between gap-6">
              <div className="space-y-1">
                <p className="font-semibold">Holiday Import Template</p>

                <p className="text-sm text-muted-foreground">
                  Includes sample holidays and validation rules.
                </p>
              </div>

              <Button
                type="button"
                variant="outline"
                className="shrink-0 h-10 min-w-32"
                onClick={handleDownloadTemplate}
              >
                <Download className="mr-2 size-4" />
                Download
              </Button>
            </div>
          </div>
        </form>

        <DialogFooter>
          <Button variant="outline" disabled={loading} onClick={onClose}>
            Cancel
          </Button>

          <Button
            className="bg-blue-500 text-white hover:bg-blue-500/90"
            type="submit"
            form="holiday-import-form"
            disabled={!isValid || loading}
          >
            {loading ? 'Uploading...' : 'Upload File'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
})
