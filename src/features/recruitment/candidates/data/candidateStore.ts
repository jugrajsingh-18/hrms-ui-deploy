export type CandidateAssignee = {
  id: string
  name: string
  colorClassName: string
}

export type CandidateResumeMeta = {
  name: string
  size: number
  type: string
  uploadedAt: string
}

export type CandidateBoardOption = {
  id: string
  name: string
  role: string
}

export type CandidateRecord = {
  id: string
  name: string
  email: string
  contactNumber: string
  currentJobLocation: string
  currentOrganization: string
  appliedFor: string
  experience: number | null
  currentCtc: number | null
  expectedCtc: number | null
  noticePeriod: number | null
  leadSource: string
  referralName: string
  additionalInformation: string
  resume: CandidateResumeMeta | null
  status: string
  subStatus: string
  createdAt: string
  updatedAt: string
  createdBy: string
  updatedBy: string
  boardId: string
  boardName: string
  boardRole: string
  assignees: CandidateAssignee[]
  directAccess: CandidateAssignee[]
}

export type CandidateDraft = Omit<
  CandidateRecord,
  | 'id'
  | 'createdAt'
  | 'updatedAt'
  | 'createdBy'
  | 'updatedBy'
  | 'boardId'
  | 'boardName'
  | 'boardRole'
  | 'assignees'
  | 'directAccess'
>

const STORAGE_KEY = 'hrms.recruitment.candidates'

export const candidateAppliedForOptions = [
  'QA Engineer',
  'Frontend Developer',
  'Business Development Executive',
] as const

export const candidateBoardOptions: CandidateBoardOption[] = [
  { id: 'qa-engineer-hiring', name: 'QA Engineer Hiring', role: 'QA Engineer' },
  { id: 'frontend-engineering-hiring', name: 'Frontend Engineering Hiring', role: 'Frontend Developer' },
  { id: 'business-development-hiring', name: 'Business Development Hiring', role: 'Business Development Executive' },
]

export const candidateLeadSourceOptions = [
  'LinkedIn',
  'Referral',
  'Naukri',
  'Career Page',
  'Consultancy',
  'Campus Drive',
  'Other',
] as const

export const candidateTeamMemberOptions: CandidateAssignee[] = [
  { id: 'tm-1', name: 'Aarav Sharma', colorClassName: 'bg-fuchsia-500 text-white' },
  { id: 'tm-2', name: 'Ananya Iyer', colorClassName: 'bg-teal-500 text-white' },
  { id: 'tm-3', name: 'Chandni', colorClassName: 'bg-violet-500 text-white' },
  { id: 'tm-4', name: 'Harish', colorClassName: 'bg-fuchsia-500 text-white' },
  { id: 'tm-5', name: 'Karan Malhotra', colorClassName: 'bg-amber-500 text-white' },
  { id: 'tm-6', name: 'Meera Reddy', colorClassName: 'bg-emerald-500 text-white' },
  { id: 'tm-7', name: 'Neha Gupta', colorClassName: 'bg-sky-500 text-white' },
  { id: 'tm-8', name: 'Priya', colorClassName: 'bg-pink-500 text-white' },
  { id: 'tm-9', name: 'Priya Nair', colorClassName: 'bg-violet-500 text-white' },
  { id: 'tm-10', name: 'Rahul Verma', colorClassName: 'bg-pink-500 text-white' },
  { id: 'tm-11', name: 'Rajesh', colorClassName: 'bg-sky-500 text-white' },
  { id: 'tm-12', name: 'Rohit', colorClassName: 'bg-sky-500 text-white' },
  { id: 'tm-13', name: 'Ritika', colorClassName: 'bg-violet-500 text-white' },
  { id: 'tm-14', name: 'Rohan', colorClassName: 'bg-sky-500 text-white' },
]

const defaultAssignees: CandidateAssignee[] = [
  {
    id: 'default-recruiter',
    name: 'Harini',
    colorClassName: 'bg-fuchsia-500 text-white',
  },
]

function getDefaultBoardByAppliedFor(appliedFor: string): CandidateBoardOption {
  return (
    candidateBoardOptions.find((option) => option.role === appliedFor) ??
    candidateBoardOptions[0]
  )
}

const seededCandidates: CandidateRecord[] = [
  {
    id: 'mock-1',
    name: 'Mitu Sharma',
    email: 'mitu.sharma@email.com',
    contactNumber: '+91 98765 44021',
    currentJobLocation: 'Bengaluru',
    currentOrganization: 'QA Engineer Hiring',
    appliedFor: 'QA Engineer',
    experience: 18.2,
    currentCtc: 15,
    expectedCtc: 20,
    noticePeriod: 45,
    leadSource: 'Referral',
    referralName: 'Anita Sharma',
    additionalInformation: 'Strong automation and API testing background.',
    resume: {
      name: 'mitu-sharma-resume.pdf',
      size: 2_400_000,
      type: 'application/pdf',
      uploadedAt: '2026-06-28T10:00:00.000Z',
    },
    status: 'In Progress',
    subStatus: 'Technical Interview',
    createdAt: '2026-07-01T10:00:00.000Z',
    createdBy: 'Harini',
    updatedBy: 'Raghav',
    updatedAt: '2026-06-28T10:00:00.000Z',
    boardId: 'qa-engineer-hiring',
    boardName: 'QA Engineer Hiring',
    boardRole: 'QA Engineer',
    assignees: [
      { id: 'a1', name: 'Harini', colorClassName: 'bg-fuchsia-500 text-white' },
      { id: 'a2', name: 'Rohit', colorClassName: 'bg-sky-500 text-white' },
      { id: 'a3', name: 'Meera', colorClassName: 'bg-violet-500 text-white' },
    ],
    directAccess: [
      { id: 'tm-3', name: 'Chandni', colorClassName: 'bg-violet-500 text-white' },
      { id: 'tm-11', name: 'Rajesh', colorClassName: 'bg-sky-500 text-white' },
    ],
  },
  {
    id: 'mock-2',
    name: 'Nisha Patel',
    email: 'nisha.patel@email.com',
    contactNumber: '+91 98210 34881',
    currentJobLocation: 'Hyderabad',
    currentOrganization: 'QA Engineer Lateral Hiring',
    appliedFor: 'QA Engineer',
    experience: 6.5,
    currentCtc: 12.5,
    expectedCtc: 16,
    noticePeriod: 60,
    leadSource: 'Referral',
    referralName: 'Suresh Patel',
    additionalInformation: 'Prefers hybrid work arrangement.',
    resume: null,
    status: 'In Progress',
    subStatus: 'Screening',
    createdAt: '2026-06-30T10:00:00.000Z',
    createdBy: 'Harini',
    updatedBy: 'Harini',
    updatedAt: '2026-06-25T10:00:00.000Z',
    boardId: 'qa-engineer-hiring',
    boardName: 'QA Engineer Hiring',
    boardRole: 'QA Engineer',
    assignees: [{ id: 'a4', name: 'Harini', colorClassName: 'bg-fuchsia-500 text-white' }],
    directAccess: [{ id: 'tm-11', name: 'Rajesh', colorClassName: 'bg-sky-500 text-white' }],
  },
  {
    id: 'mock-3',
    name: 'Diya Kapoor',
    email: 'diya.k@email.com',
    contactNumber: '+91 98990 16240',
    currentJobLocation: 'Pune',
    currentOrganization: 'Frontend Product Team',
    appliedFor: 'Frontend Developer',
    experience: 5,
    currentCtc: 18,
    expectedCtc: 23,
    noticePeriod: 30,
    leadSource: 'LinkedIn',
    referralName: '',
    additionalInformation: 'Comfortable with React, Vite, and design systems.',
    resume: {
      name: 'diya-kapoor-resume.docx',
      size: 1_850_000,
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      uploadedAt: '2026-06-24T10:00:00.000Z',
    },
    status: 'In Progress',
    subStatus: 'HR Interview',
    createdAt: '2026-06-23T10:00:00.000Z',
    createdBy: 'Charan',
    updatedBy: 'Ritika',
    updatedAt: '2026-06-24T10:00:00.000Z',
    boardId: 'frontend-engineering-hiring',
    boardName: 'Frontend Engineering Hiring',
    boardRole: 'Frontend Developer',
    assignees: [
      { id: 'a5', name: 'Charan', colorClassName: 'bg-violet-500 text-white' },
      { id: 'a6', name: 'Ritika', colorClassName: 'bg-sky-500 text-white' },
    ],
    directAccess: [{ id: 'tm-6', name: 'Meera Reddy', colorClassName: 'bg-emerald-500 text-white' }],
  },
  {
    id: 'mock-4',
    name: 'Sahil Mehta',
    email: 'sahil.m@email.com',
    contactNumber: '+91 97662 28114',
    currentJobLocation: 'Noida',
    currentOrganization: 'Frontend Campus 2026',
    appliedFor: 'Frontend Developer',
    experience: 3.5,
    currentCtc: 9,
    expectedCtc: 12,
    noticePeriod: 0,
    leadSource: 'Campus Drive',
    referralName: '',
    additionalInformation: 'Available for immediate joining.',
    resume: null,
    status: 'Applied',
    subStatus: 'Applied',
    createdAt: '2026-06-22T10:00:00.000Z',
    createdBy: 'Priya',
    updatedBy: 'Priya',
    updatedAt: '2026-06-22T10:00:00.000Z',
    boardId: 'frontend-engineering-hiring',
    boardName: 'Frontend Engineering Hiring',
    boardRole: 'Frontend Developer',
    assignees: [{ id: 'a7', name: 'Priya', colorClassName: 'bg-fuchsia-500 text-white' }],
    directAccess: [],
  },
  {
    id: 'mock-5',
    name: 'Ayesha Khan',
    email: 'ayesha.k@email.com',
    contactNumber: '+91 99871 62009',
    currentJobLocation: 'Mumbai',
    currentOrganization: 'Enterprise Sales Hiring',
    appliedFor: 'Business Development Executive',
    experience: 7,
    currentCtc: 11,
    expectedCtc: 15,
    noticePeriod: 90,
    leadSource: 'Naukri',
    referralName: '',
    additionalInformation: 'Open to travel-heavy sales roles.',
    resume: null,
    status: 'On Hold',
    subStatus: 'Compensation',
    createdAt: '2026-06-21T10:00:00.000Z',
    createdBy: 'Priya',
    updatedBy: 'Vikram',
    updatedAt: '2026-06-23T10:00:00.000Z',
    boardId: 'business-development-hiring',
    boardName: 'Business Development Hiring',
    boardRole: 'Business Development Executive',
    assignees: [{ id: 'a8', name: 'Priya', colorClassName: 'bg-fuchsia-500 text-white' }],
    directAccess: [{ id: 'tm-1', name: 'Aarav Sharma', colorClassName: 'bg-fuchsia-500 text-white' }],
  },
  {
    id: 'mock-6',
    name: 'Kabir Singh',
    email: 'kabir.s@email.com',
    contactNumber: '+91 98181 47772',
    currentJobLocation: 'Gurugram',
    currentOrganization: 'Frontend Product Team',
    appliedFor: 'Frontend Developer',
    experience: 4,
    currentCtc: 14,
    expectedCtc: 18,
    noticePeriod: 30,
    leadSource: 'LinkedIn',
    referralName: '',
    additionalInformation: 'Recently closed competing offer.',
    resume: null,
    status: 'Hired',
    subStatus: 'Offer Accepted',
    createdAt: '2026-06-20T10:00:00.000Z',
    createdBy: 'Rohan',
    updatedBy: 'Rohan',
    updatedAt: '2026-06-27T10:00:00.000Z',
    boardId: 'frontend-engineering-hiring',
    boardName: 'Frontend Engineering Hiring',
    boardRole: 'Frontend Developer',
    assignees: [{ id: 'a9', name: 'Rohan', colorClassName: 'bg-sky-500 text-white' }],
    directAccess: [{ id: 'tm-14', name: 'Rohan', colorClassName: 'bg-sky-500 text-white' }],
  },
]

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

function cloneSeededCandidates(): CandidateRecord[] {
  return seededCandidates.map((candidate) => ({
    ...candidate,
    assignees: candidate.assignees.map((assignee) => ({ ...assignee })),
    directAccess: candidate.directAccess.map((assignee) => ({ ...assignee })),
    resume: candidate.resume ? { ...candidate.resume } : null,
  }))
}

function normalizeCandidate(candidate: CandidateRecord): CandidateRecord {
  const defaultBoard = getDefaultBoardByAppliedFor(candidate.appliedFor)

  return {
    ...candidate,
    boardId: candidate.boardId || defaultBoard.id,
    boardName: candidate.boardName || defaultBoard.name,
    boardRole: candidate.boardRole || defaultBoard.role,
    assignees: Array.isArray(candidate.assignees)
      ? candidate.assignees.map((assignee) => ({ ...assignee }))
      : defaultAssignees.map((assignee) => ({ ...assignee })),
    directAccess: Array.isArray(candidate.directAccess)
      ? candidate.directAccess.map((assignee) => ({ ...assignee }))
      : [],
    resume: candidate.resume ? { ...candidate.resume } : null,
  }
}

function persistCandidates(candidates: CandidateRecord[]): CandidateRecord[] {
  if (isBrowser()) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(candidates))
  }
  return candidates
}

export function getStoredCandidates(): CandidateRecord[] {
  if (!isBrowser()) {
    return cloneSeededCandidates()
  }

  const storedValue = window.localStorage.getItem(STORAGE_KEY)
  if (!storedValue) {
    return persistCandidates(cloneSeededCandidates())
  }

  try {
    const parsedValue = JSON.parse(storedValue) as CandidateRecord[]
    if (!Array.isArray(parsedValue)) {
      return persistCandidates(cloneSeededCandidates())
    }
    return persistCandidates(parsedValue.map((candidate) => normalizeCandidate(candidate)))
  } catch {
    return persistCandidates(cloneSeededCandidates())
  }
}

export function findCandidateById(id: string): CandidateRecord | null {
  return getStoredCandidates().find((candidate) => candidate.id === id) ?? null
}

export function createCandidate(draft: CandidateDraft): CandidateRecord {
  const currentTimestamp = new Date().toISOString()
  const defaultBoard = getDefaultBoardByAppliedFor(draft.appliedFor)
  const nextCandidate: CandidateRecord = {
    ...draft,
    id: `candidate-${Date.now()}`,
    status: draft.status || 'Applied',
    subStatus: draft.subStatus || 'Applied',
    createdAt: currentTimestamp,
    updatedAt: currentTimestamp,
    createdBy: 'Current User',
    updatedBy: 'Current User',
    boardId: defaultBoard.id,
    boardName: defaultBoard.name,
    boardRole: defaultBoard.role,
    assignees: defaultAssignees.map((assignee) => ({ ...assignee })),
    directAccess: [],
  }

  const nextCandidates = [nextCandidate, ...getStoredCandidates()]
  persistCandidates(nextCandidates)
  return nextCandidate
}

export function updateCandidate(id: string, draft: CandidateDraft): CandidateRecord {
  const currentCandidates = getStoredCandidates()
  const candidateIndex = currentCandidates.findIndex((candidate) => candidate.id === id)

  if (candidateIndex < 0) {
    throw new Error('Candidate not found')
  }

  const existingCandidate = currentCandidates[candidateIndex]
  const updatedCandidate: CandidateRecord = {
    ...existingCandidate,
    ...draft,
    status: draft.status || existingCandidate.status,
    subStatus: draft.subStatus || existingCandidate.subStatus,
    updatedAt: new Date().toISOString(),
    updatedBy: 'Current User',
  }

  currentCandidates[candidateIndex] = updatedCandidate
  persistCandidates(currentCandidates)
  return updatedCandidate
}

export function deleteCandidate(id: string): void {
  const nextCandidates = getStoredCandidates().filter((candidate) => candidate.id !== id)
  persistCandidates(nextCandidates)
}

export function updateCandidateAssignment(
  candidateIds: string[],
  boardId: string,
  assignees: CandidateAssignee[],
): CandidateRecord[] {
  const currentCandidates = getStoredCandidates()
  const selectedBoard =
    candidateBoardOptions.find((boardOption) => boardOption.id === boardId) ??
    candidateBoardOptions[0]

  const nextCandidates = currentCandidates.map((candidate) =>
    candidateIds.includes(candidate.id)
      ? {
          ...candidate,
          boardId: selectedBoard.id,
          boardName: selectedBoard.name,
          boardRole: selectedBoard.role,
          assignees: assignees.map((assignee) => ({ ...assignee })),
          updatedAt: new Date().toISOString(),
          updatedBy: 'Current User',
        }
      : candidate,
  )

  persistCandidates(nextCandidates)
  return nextCandidates.filter((candidate) => candidateIds.includes(candidate.id))
}

export function updateCandidateAccess(
  candidateId: string,
  directAccess: CandidateAssignee[],
): CandidateRecord {
  const currentCandidates = getStoredCandidates()
  const candidateIndex = currentCandidates.findIndex((candidate) => candidate.id === candidateId)

  if (candidateIndex < 0) {
    throw new Error('Candidate not found')
  }

  currentCandidates[candidateIndex] = {
    ...currentCandidates[candidateIndex],
    directAccess: directAccess.map((assignee) => ({ ...assignee })),
    updatedAt: new Date().toISOString(),
    updatedBy: 'Current User',
  }

  persistCandidates(currentCandidates)
  return currentCandidates[candidateIndex]
}
