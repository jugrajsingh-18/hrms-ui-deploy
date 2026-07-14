import { z } from 'zod'

export const holidayFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Holiday name is required.')
    .max(100, 'Holiday name cannot exceed 100 characters.'),
  date: z.string().min(1, 'Holiday date is required.'),
  isOptional: z.boolean(),
  isActive: z.boolean(),
})

export type HolidayFormValues = z.infer<typeof holidayFormSchema>

export const initialHolidayForm: HolidayFormValues = {
  name: '',
  date: '',
  isOptional: false,
  isActive: true,
}
