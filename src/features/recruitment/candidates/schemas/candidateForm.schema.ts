import { z } from 'zod'
import {
  CANDIDATE_SUB_STATUS_BY_STATUS,
  CandidateStatus,
  CandidateSubStatus,
} from '../constants/candidateStatus'

const contactNumberPattern = /^[+\d]?(?:[\d\s()-]{7,}\d)$/

export const candidateFormSchema = z
  .object({
    name: z.string().trim().min(1, 'Candidate name is required'),
    email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
    contact: z
      .string()
      .trim()
      .min(1, 'Contact number is required')
      .refine((value) => contactNumberPattern.test(value), {
        message: 'Enter a valid contact number',
      }),
    candidateAppliedFor: z.string().trim().optional(),
    experience: z.string().trim().min(1, 'Experience is required'),
    currentJobLocation: z.string().trim().min(1, 'Current job location is required'),
    noticePeriod: z.string().trim().min(1, 'Notice period is required'),
    currentOrganization: z.string().trim().min(1, 'Current organization is required'),
    currentCTC: z.string().trim().min(1, 'Current CTC is required'),
    expectedCTC: z.string().trim().min(1, 'Expected CTC is required'),
    previousPosition: z.string().trim().optional(),
    leadSource: z.string().trim().optional(),
    refName: z.string().trim().optional(),
    status: z.nativeEnum(CandidateStatus).optional(),
    subStatus: z.nativeEnum(CandidateSubStatus).optional(),
    additionalInfo: z.string().trim().optional(),
  })
  .superRefine((values, ctx) => {
    if (values.status && values.subStatus) {
      const allowedSubStatuses = CANDIDATE_SUB_STATUS_BY_STATUS[values.status] ?? []

      if (!allowedSubStatuses.includes(values.subStatus)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['subStatus'],
          message: 'Sub status must match the selected status',
        })
      }
    }
  })

export type CandidateFormValues = z.infer<typeof candidateFormSchema>

export const initialCandidateFormValues: CandidateFormValues = {
  name: '',
  email: '',
  contact: '',
  candidateAppliedFor: '',
  experience: '',
  currentJobLocation: '',
  noticePeriod: '',
  currentOrganization: '',
  currentCTC: '',
  expectedCTC: '',
  previousPosition: '',
  leadSource: '',
  refName: '',
  status: CandidateStatus.TODO,
  subStatus: CandidateSubStatus.TODO,
  additionalInfo: '',
}
