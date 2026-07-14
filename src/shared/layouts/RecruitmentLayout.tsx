import { Outlet, useLocation } from 'react-router-dom'
import { BriefcaseBusiness } from 'lucide-react'
import { useState } from 'react'
import { CommonPageHeader } from '@/shared/components/common/commonPageHeader/CommonPageHeader'
import { Sidebar } from '@/shared/layouts/Sidebar'

export function RecruitmentLayout() {
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)

  const subtitle = location.pathname.includes('/candidates')
    ? 'Candidates'
    : location.pathname.includes('/hiring-boards')
      ? 'Hiring Boards'
      : 'Dashboard'

  return (
    <div className="min-h-screen bg-background">
      <Sidebar collapsed={collapsed} onCollapsedChange={setCollapsed} />
      <main
        className={`min-h-screen min-w-0 transition-all duration-200 ${
          collapsed ? 'ml-[4.5rem]' : 'ml-66'
        }`}
      >
        <div className="[&_header>div>div:first-child>span]:border-orange-500/20 [&_header>div>div:first-child>span]:bg-orange-500/10 [&_header>div>div:first-child>span]:text-orange-600 dark:[&_header>div>div:first-child>span]:text-orange-300">
          <CommonPageHeader
            title="Recruitment"
            subtitle={subtitle}
            icon={<BriefcaseBusiness className="size-5" />}
          />
        </div>
        <div className="overflow-x-hidden px-5 py-5 sm:px-6 sm:py-6 lg:px-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
