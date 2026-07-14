import { Api } from './hrmsApi'
import { env } from '@/shared/config/env'
import { useAuthStore } from '@/store/authStore'
import { storeTokens, getStoredRefreshToken } from '@/shared/utils/token'
import type { AxiosError, AxiosResponse } from 'axios'

let isRefreshing = false
let failedQueue: Array<{
  resolve: (token: string | null) => void
  reject: (error: AxiosError) => void
}> = []

const processQueue = (error: AxiosError | null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })

  isRefreshing = false
  failedQueue = []
}

export const hrmsApi = new Api({
  baseURL: env.VITE_API_BASE_URL,
  securityWorker: async () => {
    const token = useAuthStore.getState().accessToken
    if (token) {
      return { headers: { Authorization: `Bearer ${token}` } }
    }
  },
})

type ApiAxiosResponse<T = unknown> = AxiosResponse<T> & { apiMessage?: string }

const unwrapSuccessEnvelope = (data: unknown): { data: unknown; message?: string } => {
  if (
    data &&
    typeof data === 'object' &&
    'message' in data &&
    typeof (data as { message: unknown }).message === 'string' &&
    'data' in data
  ) {
    const envelope = data as { message: string; data: unknown }
    return { data: envelope.data, message: envelope.message }
  }

  return { data }
}

export function getApiMessage(response: AxiosResponse): string | undefined {
  return (response as ApiAxiosResponse).apiMessage
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!error || typeof error !== 'object' || !('response' in error)) {
    return fallback
  }

  const message = (error as AxiosError<{ message?: string | string[] }>).response?.data?.message

  if (typeof message === 'string') {
    return message
  }

  if (Array.isArray(message)) {
    return message.join(', ')
  }

  return fallback
}

hrmsApi.instance.interceptors.response.use(
  (response) => {
    const unwrapped = unwrapSuccessEnvelope(response.data)
    response.data = unwrapped.data
    if (unwrapped.message) {
      ;(response as ApiAxiosResponse).apiMessage = unwrapped.message
    }
    return response
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as any

    if (error.config?.url?.includes('/auth/refresh')) {
      return Promise.reject(error)
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`
          return hrmsApi.instance(originalRequest)
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const refreshToken = getStoredRefreshToken()
        if (!refreshToken) {
          throw new Error('No refresh token')
        }

        const response = await hrmsApi.auth.authControllerRefresh({ refreshToken })
        const { accessToken: newAccessToken, refreshToken: newRefreshToken, expiresAt, user } = response.data

        useAuthStore.getState().setAccessToken(newAccessToken)
        storeTokens(newAccessToken, newRefreshToken, expiresAt, user)

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
        processQueue(null, newAccessToken)
        return hrmsApi.instance(originalRequest)
      } catch (refreshError) {
        useAuthStore.getState().logout()
        processQueue(refreshError as AxiosError, null)
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  },
)
