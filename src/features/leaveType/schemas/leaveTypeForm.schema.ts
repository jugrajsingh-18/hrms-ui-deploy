import { z } from 'zod'

export const leaveTypeFormSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  code: z
    .string()
    .trim()
    .min(2, 'Code must be at least 2 characters')
    .max(10, 'Code must be at most 10 characters')
    .regex(/^[A-Za-z0-9]+$/, 'Code must contain only letters and numbers'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Enter a valid hex color'),
  active: z.boolean(),
})

export type LeaveTypeFormValues = z.infer<typeof leaveTypeFormSchema>

export const initialLeaveTypeForm: LeaveTypeFormValues = {
  name: '',
  code: '',
  color: '#8b5cf6',
  active: true,
}
