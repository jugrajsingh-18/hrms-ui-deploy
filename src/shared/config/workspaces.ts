import {
  Box,
  BriefcaseBusiness,
  CalendarDays,
  FileText,
  LayoutDashboard,
  ListChecks,
  SquareKanban,
  ScrollText,
  Umbrella,
  UserCircle,
  UserRound,
  Users,
  Wallet,
  type LucideIcon,
  Cuboid,
} from 'lucide-react'

import {
  dashboardRoutes,
  leaveManagementRoutes,
  recruitmentRoutes,
  assetsRoutes,
  documentsRoutes,
} from '@/routes/paths'

export interface NavItem {
  label: string
  path: string
  icon: LucideIcon
  badge?: number
  exact?: boolean
}

export interface NavGroup {
  heading: string
  items: NavItem[]
}

export interface WorkspaceOption {
  label: string
  subtitle: string
  description: string
  path: string
  icon: LucideIcon
  colorClass: string
  navGroups: NavGroup[]
}

export const workspaceOptions: WorkspaceOption[] = [
  {
    label: 'People',
    subtitle: 'Employee workspace',
    description: 'Profiles, time off, assets, and employee documents.',
    path: '/dashboard',
    icon: Users,
    colorClass: 'bg-blue-500',
    navGroups: [
      {
        heading: 'My Workspace',
        items: [
          { label: 'Dashboard', path: dashboardRoutes.index, icon: LayoutDashboard, exact: true },
          { label: 'My Leaves', path: dashboardRoutes.myLeave, icon: Umbrella },
        ],
      },
      {
        heading: 'Account',
        items: [{ label: 'Profile & Settings', path: dashboardRoutes.profile, icon: UserCircle }],
      },
    ],
  },
  {
    label: 'Recruitment',
    subtitle: 'Hiring workspace',
    description: 'Candidates, openings, offers, and onboarding.',
    path: recruitmentRoutes.index,
    icon: BriefcaseBusiness,
    colorClass: 'bg-orange-400',
    navGroups: [
      {
        heading: 'Recruitment',
        items: [
          {
            label: 'Dashboard',
            path: recruitmentRoutes.index,
            icon: LayoutDashboard,
            exact: true,
          },
          {
            label: 'Job Openings',  
            path: recruitmentRoutes.jobOpenings,
            icon: BriefcaseBusiness,
          },  
          {
            label: 'Hiring Boards',
            path: recruitmentRoutes.hiringBoards,
            icon: SquareKanban,
          },
          {
            label: 'Candidates',
            path: recruitmentRoutes.candidates,
            icon: UserRound,
          },
        ],
      },
    ],
  },
  {
    label: 'Leave Administration',
    subtitle: 'Admin workspace',
    description: 'Applications, policies, balances, and reporting.',
    path: leaveManagementRoutes.index,
    icon: Umbrella,
    colorClass: 'bg-violet-500',
    navGroups: [
      {
        heading: 'Leave Administration',
        items: [
          { label: 'Applications', path: leaveManagementRoutes.leaveApplication, icon: ListChecks },
          { label: 'Leave Types', path: leaveManagementRoutes.leaveType, icon: Umbrella },
          { label: 'Leave Policies', path: leaveManagementRoutes.leavePolicy, icon: ScrollText },
          { label: 'Holidays', path: leaveManagementRoutes.holidays, icon: CalendarDays },
          { label: 'Leave Balances', path: leaveManagementRoutes.leaveBalance, icon: Wallet },
        ],
      },
    ],
  },
  {
    label: 'Assets',
    subtitle: 'Asset workspace',
    description: 'Inventory, assignments, and support tickets.',
    path: assetsRoutes.index,
    icon: Box,
    colorClass: 'bg-emerald-500',
    navGroups: [
      {
        heading: 'Assets',
        items: [
          { label: 'Dashboard', path: assetsRoutes.index, icon: LayoutDashboard, exact: true },
          { label: 'Inventory', path: assetsRoutes.inventory, icon:Cuboid, exact: true },
        ],
      },
    ],
  },
  {
    label: 'Documents',
    subtitle: 'Document workspace',
    description: 'Employee and company document management.',
    path: documentsRoutes.index,
    icon: FileText,
    colorClass: 'bg-rose-500',
    navGroups: [
      {
        heading: 'Documents',
        items: [
          {
            label: 'Dashboard',
            path: documentsRoutes.index,
            icon: LayoutDashboard,
            exact: true,
          },
        ],
      },
    ],
  },
]

export function resolveActiveWorkspace(pathname: string): WorkspaceOption {
  const sorted = [...workspaceOptions].sort((a, b) => b.path.length - a.path.length)
  return (
    sorted.find((w) => pathname === w.path || pathname.startsWith(w.path + '/')) ??
    workspaceOptions[0]
  )
}

function isNavItemActive(pathname: string, item: NavItem): boolean {
  return item.exact
    ? pathname === item.path
    : pathname === item.path || pathname.startsWith(item.path + '/')
}

export function resolveActiveNavItem(pathname: string): NavItem | undefined {
  const workspace = resolveActiveWorkspace(pathname)
  return workspace.navGroups
    .flatMap((group) => group.items)
    .find((item) => isNavItemActive(pathname, item))
}
