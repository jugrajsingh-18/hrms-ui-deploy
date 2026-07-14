import type { UserResponseDto } from '@/api/hrmsApi'

// Tokens are persisted in localStorage (not httpOnly cookies) for simplicity,
// which increases XSS exposure since any injected script can read them.
// Accepted trade-off for now; revisit with httpOnly cookies or an in-memory
// access token if the threat model requires stronger XSS protection.
const ACCESS_TOKEN_KEY = 'accessToken'
const ACCESS_TOKEN_EXPIRES_AT_KEY = 'accessTokenExpiresAt'
const REFRESH_TOKEN_KEY = 'refreshToken'
const USER_KEY = 'user'

const GRACE_PERIOD_MS = 30_000

export function getStoredAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY)
}

export function getStoredRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY)
}

export function getStoredUser(): UserResponseDto | null {
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as UserResponseDto
  } catch {
    return null
  }
}

export function storeTokens(
  accessToken: string,
  refreshToken: string,
  expiresAt: string,
  user?: UserResponseDto,
): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
  localStorage.setItem(ACCESS_TOKEN_EXPIRES_AT_KEY, expiresAt)
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  }
}

export function clearTokens(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(ACCESS_TOKEN_EXPIRES_AT_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export function isAccessTokenValid(): boolean {
  const expiresAt = localStorage.getItem(ACCESS_TOKEN_EXPIRES_AT_KEY)
  if (!expiresAt) return false

  const expiryTime = new Date(expiresAt).getTime()
  const now = Date.now()

  return expiryTime - now > GRACE_PERIOD_MS
}
