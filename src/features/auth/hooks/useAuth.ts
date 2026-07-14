import { useAuthStore } from '@/store/authStore'

export const useAuth = () => {
  const {
    user,
    accessToken,
    isAuthenticated,
    isLoading,
    error,
    setUser,
    setAccessToken,
    setLoading,
    setError,
    logout,
  } = useAuthStore()

  return {
    user,
    accessToken,
    isAuthenticated,
    isLoading,
    error,
    setUser,
    setAccessToken,
    setLoading,
    setError,
    logout,
  }
}
