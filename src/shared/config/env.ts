import { z } from 'zod'

const envSchema = z.object({
  VITE_API_BASE_URL: z.string().default(''),
})

export type Environment = z.infer<typeof envSchema>

const parseEnv = (): Environment => {
  const parsed = envSchema.safeParse({
    VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
  })

  if (!parsed.success) {
    console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors)
    throw new Error('Environment variables validation failed')
  }

  return {
    ...parsed.data,
    VITE_API_BASE_URL: normalizeApiBaseUrl(parsed.data.VITE_API_BASE_URL),
  }
}

export const env = parseEnv()

function normalizeApiBaseUrl(value: string): string {
  const trimmedValue = value.trim()

  if (!trimmedValue) {
    return ''
  }

  if (/^https?:\/\//i.test(trimmedValue)) {
    return trimmedValue.replace(/\/+$/, '')
  }

  const withoutLeadingSlashes = trimmedValue.replace(/^\/+/, '')
  return `/${withoutLeadingSlashes}`.replace(/\/+$/, '')
}
