import { Routes, Route } from 'react-router-dom'
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute'
import { DashboardLayout } from '@/shared/layouts/DashboardLayout'
import { RecruitmentLayout } from '@/shared/layouts/RecruitmentLayout'
import { AssetsLayout } from '@/shared/layouts/AssetsLayout'
import { DocumentsLayout } from '@/shared/layouts/DocumentsLayout'
import { LoginPage } from '@/pages/LoginPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { MyLeavePage } from '@/pages/MyLeavePage'
import { ProfilePage } from '@/pages/ProfilePage'
import { UsersPage } from '@/pages/UsersPage'
import { UserDetailPage } from '@/pages/UserDetailPage'
import { UserFormPage } from '@/pages/UserFormPage'
import { RolesPage } from '@/pages/RolesPage'
import { RoleFormPage } from '@/pages/RoleFormPage'
import { LeaveTypesPage } from '@/pages/leaveManagement/leaveType/LeaveTypesPage'
import { LeavePoliciesPage } from '@/pages/leaveManagement/leavePolicy/LeavePoliciesPage'
import { LeaveBalancesPage } from '@/pages/leaveManagement/leaveBalance/LeaveBalancesPage'
import { LeaveApplicationsPage } from '@/pages/leaveManagement/leaveApplication/LeaveApplicationsPage'
import { UnauthorizedPage } from '@/pages/UnauthorizedPage'
import { RedirectPage } from '@/pages/RedirectPage'
import { RecruitmentPage } from '@/pages/RecruitmentPage'
import { RecruitmentBoardsPage } from '@/pages/recruitment/RecruitmentBoardsPage'
import { AssetsPage } from '@/pages/assets/AssetsPage'
import { DocumentsPage } from '@/pages/DocumentsPage'
import { CandidatesPage } from '@/pages/recruitment/CandidatesPage'
import { CandidateFormPage } from '@/pages/recruitment/CandidateFormPage'
import { CandidateDetailsPage } from '@/pages/recruitment/CandidateDetailsPage'
import {
  routes,
  dashboardRoutes,
  leaveManagementRoutes,
  recruitmentRoutes,
  assetsRoutes,
  documentsRoutes,
} from './paths'
import { LeaveManagementLayout } from '@/shared/layouts/LeaveManagementLayout'
import { JobOpening } from '@/pages/jobOpeningManagement/jobOpening/JobOpeningPage'
import HolidayListingPage from '@/pages/leaveManagement/holiday/HolidayListingPage'
import AssetInventoryPage from '@/pages/assets/AssetInventoryPage'

export function AppRouter() {
  return (
    <Routes>
      <Route path={routes.root} element={<RedirectPage />} />
      <Route path={routes.login} element={<LoginPage />} />
      <Route path={routes.unauthorized} element={<UnauthorizedPage />} />

      <Route
        path={dashboardRoutes.index}
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="my-leave" element={<MyLeavePage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route
          path="users"
          element={
            <ProtectedRoute requireSuperAdmin>
              <UsersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="users/new"
          element={
            <ProtectedRoute requireSuperAdmin>
              <UserFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="users/:id"
          element={
            <ProtectedRoute requireSuperAdmin>
              <UserDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="users/:id/edit"
          element={
            <ProtectedRoute requireSuperAdmin>
              <UserFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="roles"
          element={
            <ProtectedRoute requireSuperAdmin>
              <RolesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="roles/new"
          element={
            <ProtectedRoute requireSuperAdmin>
              <RoleFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="roles/:id/edit"
          element={
            <ProtectedRoute requireSuperAdmin>
              <RoleFormPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route
        path={recruitmentRoutes.index}
        element={
          <ProtectedRoute>
            <RecruitmentLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<RecruitmentPage />} />
        <Route path="hiring-boards" element={<RecruitmentBoardsPage />} />
        <Route path="job-openings" element={<JobOpening />} />
        <Route path="candidates" element={<CandidatesPage />} />
        <Route path="candidates/new" element={<CandidateFormPage mode="create" />} />
        <Route path="candidates/:id" element={<CandidateDetailsPage />} />
        <Route path="candidates/:id/edit" element={<CandidateFormPage mode="edit" />} />
      </Route>

      <Route
        path={assetsRoutes.index}
        element={
          <ProtectedRoute>
            <AssetsLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AssetsPage />} />
        <Route path="inventory" element={<AssetInventoryPage />} />
      </Route>

      <Route
        path={documentsRoutes.index}
        element={
          <ProtectedRoute>
            <DocumentsLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DocumentsPage />} />
      </Route>
      <Route
        path={leaveManagementRoutes.index}
        element={
          <ProtectedRoute>
            <LeaveManagementLayout />
          </ProtectedRoute>
        }
      >
        <Route path={'leave-application'} element={<LeaveApplicationsPage />} />
        <Route path={'leave-type'} element={<LeaveTypesPage />} />
        <Route path={'leave-policy'} element={<LeavePoliciesPage />} />

        <Route path="holidays" element={<HolidayListingPage />} />
        <Route path={'leave-balance'} element={<LeaveBalancesPage />} />
      </Route>
    </Routes>
  )
}
