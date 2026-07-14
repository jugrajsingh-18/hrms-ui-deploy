import { useQuery } from '@tanstack/react-query'
import { useAuth } from './useAuth'
import {
  LEAVE_BALANCE_ADJUST_PERMISSION,
  permissionsApi,
} from '../api/permissions'

export const permissionKeys = {
  currentUser: ['permissions', 'current-user'] as const,
}

export function useCurrentUserPermissions() {
  const { isAuthenticated, user } = useAuth()

  return useQuery({
    queryKey: permissionKeys.currentUser,
    queryFn: () => permissionsApi.getCurrentUserPermissions().then((res) => res.data),
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
    select: (data) => ({
      permissionKeys: data.permissionKeys,
      canAdjustLeaveBalance:
        user?.isSuperAdmin === true ||
        data.permissionKeys.includes(LEAVE_BALANCE_ADJUST_PERMISSION),
    }),
  })
}
