import type { UserResponseDto } from '@/api/hrmsApi'

export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'USER'

export interface AuthState {
  user: UserResponseDto | null
  accessToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

export type { UserResponseDto, CreateUserDto, UpdateUserDto } from '@/api/hrmsApi'
