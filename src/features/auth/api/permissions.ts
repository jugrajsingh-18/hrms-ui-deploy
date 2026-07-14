import { type ErrorResponseDto } from '@/api/hrmsApi'
import { hrmsApi } from '@/api/hrmsClient'

export type UserEffectivePermissionsResponseDto = {
  userId: string
  permissions: Record<string, string[]>
  permissionKeys: string[]
}

export const permissionsApi = {
  getCurrentUserPermissions: () =>
    hrmsApi.request<UserEffectivePermissionsResponseDto, ErrorResponseDto>({
      path: '/users/me/permissions',
      method: 'GET',
      secure: true,
      format: 'json',
    }),
}

export const LEAVE_BALANCE_ADJUST_PERMISSION = 'leave_management.leave_balance.adjust'
