import { z } from 'zod'

export const holidayGenerateSchema = z
  .object({
    source: z.enum(['existing', 'api']),
    sourceYear: z.string().optional(),
    targetYear: z.string().min(1, 'Target year is required'),
    countryCode: z.string().optional(),
    overwriteExisting: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.source === 'existing') {
      if (!data.sourceYear) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['sourceYear'],
          message: 'Source year is required',
        })
      }

      if (data.sourceYear === data.targetYear) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['targetYear'],
          message: 'Source year and target year cannot be the same.',
        })
      }
    }

    if (data.source === 'api' && !data.countryCode) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['countryCode'],
        message: 'Country is required',
      })
    }
  })

export type HolidayGenerateFormValues = z.infer<typeof holidayGenerateSchema>

export const initialHolidayGenerateForm: HolidayGenerateFormValues = {
  source: 'existing',
  sourceYear: '',
  targetYear: '',
  countryCode: '',
  overwriteExisting: false,
}
