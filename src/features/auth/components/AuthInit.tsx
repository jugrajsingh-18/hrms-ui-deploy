import { useEffect, useRef, useState } from 'react'
import { useAuthStore } from '@/store/authStore'
import { hrmsApi } from '@/api/hrmsClient'
import { getStoredAccessToken, getStoredRefreshToken, getStoredUser, storeTokens, clearTokens, isAccessTokenValid } from '@/shared/utils/token'

export function AuthInit({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false)
  const { setAccessToken, setUser, setLoading } = useAuthStore()
  const initCalled = useRef(false)

  useEffect(() => {
    if (initCalled.current) return
    initCalled.current = true

    const init = async () => {
      const storedAccessToken = getStoredAccessToken()
      const storedUser = getStoredUser()

      if (storedAccessToken && isAccessTokenValid() && storedUser) {
        setAccessToken(storedAccessToken)
        setUser(storedUser)
        setReady(true)
        return
      }

      const refreshToken = getStoredRefreshToken()
      if (!refreshToken) {
        clearTokens()
        setReady(true)
        return
      }

      setLoading(true)
      try {
        const res = await hrmsApi.auth.authControllerRefresh({ refreshToken })
        const { accessToken, refreshToken: newRefreshToken, user, expiresAt } = res.data
        setAccessToken(accessToken)
        setUser(user)
        storeTokens(accessToken, newRefreshToken, expiresAt, user)
      } catch {
        clearTokens()
        useAuthStore.getState().logout()
      } finally {
        setLoading(false)
        setReady(true)
      }
    }

    init()
  }, [setAccessToken, setUser, setLoading])

  if (!ready) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary" />
      </div>
    )
  }

  return <>{children}</>
}
