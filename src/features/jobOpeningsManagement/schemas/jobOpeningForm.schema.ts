import { z } from 'zod'

export const jobOpeningFormSchema = z.object({
  name: z.string().trim().min(3, 'Job title is required').max(70, 'Job title must be at most 70 characters'),
  description: z
    .string()
    .trim()
    .min(20, 'Description must be at least 20 characters')
    .max(200, 'Description must be at most 200 characters'),
  isOpen: z.boolean(),
})

export type JobOpeningFormValues = z.infer<typeof jobOpeningFormSchema>

export const initialJobOpeningForm: JobOpeningFormValues = {
  name: '',
  description: '',
  isOpen: true,
}
