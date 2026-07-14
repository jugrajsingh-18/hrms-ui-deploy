import { Briefcase, Clock, FileText, Users } from 'lucide-react'

import { LoginForm } from '@/features/auth/components/LoginForm'
import { useTheme } from '@/shared/hooks/useTheme'

const features = [
  {
    icon: Users,
    title: 'People',
    subtitle: 'Profiles & Org',
  },
  {
    icon: Briefcase,
    title: 'Recruitment',
    subtitle: 'Hiring & Onboarding',
  },
  {
    icon: Clock,
    title: 'Leave',
    subtitle: 'Time Off Management',
  },
  {
    icon: FileText,
    title: 'Documents',
    subtitle: 'File Management',
  },
] as const

export function LoginPage() {
  const { darkMode, toggleTheme } = useTheme()

  return (
    <div className="relative min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <button
        type="button"
        onClick={toggleTheme}
        className="absolute right-6 top-6 z-10 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
      >
        {darkMode ? 'Light mode' : 'Dark mode'}
      </button>

      <div className="flex min-h-screen items-center justify-center px-6 py-16 sm:px-10">
        <div className="flex w-full max-w-6xl flex-col items-center gap-12 md:flex-row md:items-center md:gap-10 lg:gap-16">
          {/* Left — branding */}
          <div className="flex w-full flex-1 flex-col md:max-w-xl">
            <div className="mb-8 flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-blue-600 text-white dark:bg-blue-500">
                <Briefcase className="size-5" />
              </div>
              <div>
                <p className="text-lg font-bold leading-tight">Blobstation</p>
                <p className="text-[11px] font-medium tracking-widest text-zinc-500 dark:text-zinc-400">
                  ENTERPRISE HRMS
                </p>
              </div>
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-[2.5rem] lg:leading-tight">
              Unified HR Management
            </h1>
            <p className="mt-4 text-base leading-relaxed text-zinc-500 dark:text-zinc-400">
              Streamline recruitment, onboarding, leave management, asset tracking, and documentation
              in one integrated platform.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {features.map(({ icon: Icon, title, subtitle }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="mb-3 flex size-9 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                    <Icon className="size-4" />
                  </div>
                  <p className="font-semibold">{title}</p>
                  <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</p>
                </div>
              ))}
            </div>

            <p className="mt-10 text-sm text-zinc-400">
              © 2026 Blobstation Technologies. All rights reserved.
            </p>
          </div>

          {/* Right — sign in */}
          <div className="w-full shrink-0 md:w-[400px] lg:w-[420px]">
            <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
              <div className="mb-8">
                <h2 className="text-2xl font-bold">Sign in</h2>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  Enter your work credentials to continue
                </p>
              </div>

              <LoginForm />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
