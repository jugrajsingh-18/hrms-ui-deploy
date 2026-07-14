import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { authApi } from '@/features/auth/api/auth'
import { storeTokens } from '@/shared/utils/token'
import { Button } from '@/shared/components/ui/button'
import { cn } from '@/shared/utils'
import { clearRedirectPath, getPendingRedirectPath } from '@/features/auth/utils/redirect'

const loginSchema = z.object({
  workEmail: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
})

type LoginFormData = z.infer<typeof loginSchema>

const inputClassName =
  'w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500'

export function LoginForm() {
  const navigate = useNavigate()
  const { setUser, setAccessToken, setLoading, setError, error } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginFormData) => {
    setIsSubmitting(true)
    setError(null)
    setLoading(true)

    try {
      const result = await authApi.login(data)
      const { accessToken, refreshToken, expiresAt, user } = result

      setAccessToken(accessToken)
      setUser(user)
      storeTokens(accessToken, refreshToken, expiresAt, user)

      const redirectPath = getPendingRedirectPath()
      clearRedirectPath()

      navigate(redirectPath || '/dashboard', { replace: true })
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message ||
        err?.message ||
        'Login failed. Please check your credentials.'
      setError(errorMessage)
    } finally {
      setIsSubmitting(false)
      setLoading(false)
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-2">
          <label htmlFor="workEmail" className="text-sm font-medium">
            Work Email
          </label>
          <input
            id="workEmail"
            type="email"
            placeholder="you@blobstation.com"
            className={inputClassName}
            {...register('workEmail')}
          />
          {errors.workEmail && (
            <p className="text-sm text-destructive">{errors.workEmail.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className="text-sm font-medium">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              className={cn(inputClassName, 'pr-11')}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 transition-colors hover:text-zinc-600 dark:hover:text-zinc-300"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-sm text-destructive">{errors.password.message}</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
            <input
              type="checkbox"
              className="size-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500/40 dark:border-zinc-600 dark:bg-zinc-950"
            />
            Remember me
          </label>
          <button
            type="button"
            className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          >
            Forgot password?
          </button>
        </div>

        {error && (
          <p className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>
        )}

        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-11 w-full rounded-xl bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700 dark:bg-blue-500 dark:text-zinc-900 dark:hover:bg-blue-400"
          size="lg"
        >
          {isSubmitting ? 'Signing in...' : 'Continue'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
        Don&apos;t have an account?{' '}
        <button
          type="button"
          className="font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
        >
          Contact your administrator
        </button>
      </p>
    </>
  )
}
