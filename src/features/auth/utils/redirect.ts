const REDIRECT_STORAGE_KEY = 'authRedirectPath'

function isSafeRedirectPath(path: string | null | undefined): path is string {
  if (!path) return false

  const trimmed = path.trim()
  if (!trimmed) return false
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('//')) {
    return false
  }

  return trimmed.startsWith('/')
}

function normalizeRedirectPath(path: string | null | undefined): string | null {
  if (!isSafeRedirectPath(path)) return null

  const trimmedPath = path.trim()
  const [pathname, search = ''] = trimmedPath.split('?')

  if (pathname.startsWith('/adminview/')) {
    const id = pathname.replace('/adminview/', '').trim()
    if (id) {
      return `/recruitment/candidates/${id}${search ? `?${search}` : ''}`
    }
  }

  return `${pathname}${search ? `?${search}` : ''}`
}

function getRedirectFromQuery(search: string | null | undefined): string | null {
  if (!search) return null

  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  const redirect = params.get('redirect')
  return isSafeRedirectPath(redirect) ? redirect : null
}

export function saveRedirectPath(path: string | null | undefined) {
  if (typeof window === 'undefined') return

  const normalizedPath = normalizeRedirectPath(path)
  if (normalizedPath) {
    window.sessionStorage.setItem(REDIRECT_STORAGE_KEY, normalizedPath)
    return
  }

  window.sessionStorage.removeItem(REDIRECT_STORAGE_KEY)
}

export function getPendingRedirectPath(search?: string | null) {
  if (typeof window === 'undefined') return null

  const fromQuery = getRedirectFromQuery(search ?? window.location.search)
  if (fromQuery) {
    return normalizeRedirectPath(fromQuery)
  }

  const fromStorage = window.sessionStorage.getItem(REDIRECT_STORAGE_KEY)
  return normalizeRedirectPath(fromStorage)
}

export function clearRedirectPath() {
  if (typeof window === 'undefined') return

  window.sessionStorage.removeItem(REDIRECT_STORAGE_KEY)
}
