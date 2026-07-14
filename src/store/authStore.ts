import { create } from 'zustand'
import type { UserResponseDto } from '@/api/hrmsApi'
import type { AuthState } from '@/features/auth/types'
import { clearTokens } from '@/shared/utils/token'
import { queryClient } from '@/lib/queryClient'

interface AuthStoreState extends AuthState {
  setUser: (user: UserResponseDto | null) => void
  setAccessToken: (token: string | null) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  setAuthenticated: (authenticated: boolean) => void
  logout: () => void
  reset: () => void
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
}

export const useAuthStore = create<AuthStoreState>((set) => ({
  ...initialState,

  setUser: (user) =>
    set({
      user,
      isAuthenticated: user !== null,
    }),

  setAccessToken: (token) =>
    set({
      accessToken: token,
      isAuthenticated: token !== null,
    }),

  setLoading: (loading) =>
    set({
      isLoading: loading,
    }),

  setError: (error) =>
    set({
      error,
    }),

  setAuthenticated: (authenticated) =>
    set({
      isAuthenticated: authenticated,
    }),

  logout: () => {
    clearTokens()
    queryClient.clear()
    set({
      ...initialState,
      accessToken: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
    })
  },

  reset: () => set(initialState),
}))
