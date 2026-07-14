export const authRoutes = {
  login: '/login',
  unauthorized: '/unauthorized',
} as const

export const dashboardRoutes = {
  index: '/dashboard',
  profile: '/dashboard/profile',
  myLeave: '/dashboard/my-leave',
  users: '/dashboard/users',
  userCreate: '/dashboard/users/new',
  userDetail: '/dashboard/users/:id',
  userEdit: '/dashboard/users/:id/edit',
  roles: '/dashboard/roles',
  roleCreate: '/dashboard/roles/new',
  roleEdit: '/dashboard/roles/:id/edit',
  leaveManagement: '/dashboard/leave-management',
  leaveTypes: '/dashboard/leave-management/leave-types',
  holidays: '/dashboard/leave-management/holidays',
} as const

export const recruitmentRoutes = {
  index: '/recruitment',
  hiringBoards: '/recruitment/hiring-boards',
  candidates: '/recruitment/candidates',
  candidateCreate: '/recruitment/candidates/new',
  candidateDetail: '/recruitment/candidates/:id',
  candidateEdit: '/recruitment/candidates/:id/edit',
  jobOpenings: '/recruitment/job-openings',
} as const

export const assetsRoutes = {
  index: '/assets',
  inventory:'/assets/inventory'
} as const

export const documentsRoutes = {
  index: '/documents',
} as const

export const leaveManagementRoutes = {
  index: '/leave-management',
  leaveApplication: '/leave-management/leave-application',
  leaveType: '/leave-management/leave-type',
  leavePolicy: '/leave-management/leave-policy',
  holidays: '/leave-management/holidays',
  leaveBalance: '/leave-management/leave-balance',
} as const

export const jobOpeningsRoutes = {
  index: '/job-openings',
  jobOpening: '/job-openings/job-opening',
} as const

export const routes = {
  root: '/',
  ...authRoutes,
  ...dashboardRoutes,
  ...recruitmentRoutes,
  ...assetsRoutes,
  ...documentsRoutes,
  ...leaveManagementRoutes,
  ...jobOpeningsRoutes,
} as const
