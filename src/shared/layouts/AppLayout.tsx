import { Outlet, useLocation } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'

import { Sidebar } from '@/shared/layouts/Sidebar'
import { CommonPageHeader } from '@/shared/components/common/commonPageHeader/CommonPageHeader'
import { resolveActiveNavItem } from '@/shared/config/workspaces'
import { useState } from 'react'
import { cn } from '../utils'

interface AppLayoutProps {
  title: string
  icon: LucideIcon
}

export function AppLayout({ title, icon: Icon }: AppLayoutProps) {
  const { pathname } = useLocation()
  const [collapsed, setCollapsed] = useState(false)
  const subtitle = resolveActiveNavItem(pathname)?.label ?? 'Overview'

  return (
    <div className="min-h-screen bg-background">
      <Sidebar collapsed={collapsed} onCollapsedChange={setCollapsed} />

      <main
        className={cn(
          'min-h-screen transition-all duration-200',
          collapsed ? 'ml-[4.5rem]' : 'ml-66',
        )}
      >
        <CommonPageHeader title={title} subtitle={subtitle} icon={<Icon className="size-5" />} />
        <div className="max-w-full px-4 sm:px-6 lg:px-6 py-4">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
