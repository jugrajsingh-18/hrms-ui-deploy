import { z } from 'zod'

const MAX_FILE_SIZE = 5 * 1024 * 1024

const ACCEPTED_TYPES = [
  'text/csv',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
]

export const holidayImportSchema = z.object({
  file: z
    .instanceof(File, {
      message: 'Please select a file.',
    })
    .refine((file) => file.size <= MAX_FILE_SIZE, {
      message: 'Maximum file size is 5 MB.',
    })
    .refine((file) => ACCEPTED_TYPES.includes(file.type), {
      message: 'Only CSV, XLS and XLSX files are allowed.',
    }),
})

export type HolidayImportFormValues = z.infer<typeof holidayImportSchema>

export const initialHolidayImportForm: HolidayImportFormValues = {
  file: undefined as unknown as File,
}