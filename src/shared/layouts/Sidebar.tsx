import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Info } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip'
import { workspaceOptions, resolveActiveWorkspace, type NavItem } from '@/shared/config/workspaces'
function SidebarNavItem({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const navigate = useNavigate()
  const location = useLocation()
  const Icon = item.icon

  const isActive = item.exact
    ? location.pathname === item.path
    : location.pathname === item.path || location.pathname.startsWith(item.path + '/')

  const buttonClassName = `w-full cursor-pointer justify-start gap-3 border ${
    isActive
      ? 'border-blue-500/70 bg-blue-500/10 text-blue-700 shadow-[inset_3px_0_0_rgb(59_130_246)] hover:bg-blue-500/15 hover:text-blue-700 dark:border-blue-400/60 dark:bg-blue-500/15 dark:text-blue-200 dark:hover:bg-blue-500/20 dark:hover:text-blue-100'
      : 'border-transparent text-muted-foreground hover:bg-muted hover:text-foreground'
  } ${collapsed ? 'justify-center px-0' : ''}`

  const button = (
    <Button variant="ghost" className={buttonClassName} onClick={() => navigate(item.path)}>
      <Icon className="w-4 h-4 shrink-0" />
      {!collapsed && (
        <>
          <span className="flex-1 text-left">{item.label}</span>
          {item.badge !== undefined && (
            <span className="ml-auto flex size-5 items-center justify-center rounded-full bg-destructive text-[10px] font-semibold text-destructive-foreground">
              {item.badge}
            </span>
          )}
        </>
      )}
    </Button>
  )

  if (!collapsed) return button

  return (
    <Tooltip>
      <TooltipTrigger delay={0} render={<span className="flex w-full" />}>
        {button}
      </TooltipTrigger>
      <TooltipContent side="right">{item.label}</TooltipContent>
    </Tooltip>
  )
}

type SidebarProps = {
  collapsed: boolean
  onCollapsedChange: React.Dispatch<React.SetStateAction<boolean>>
}

export function Sidebar({ collapsed, onCollapsedChange }: SidebarProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const [switcherOpen, setSwitcherOpen] = useState(false)

  const activeWorkspace = resolveActiveWorkspace(location.pathname)
  const ActiveWorkspaceIcon = activeWorkspace.icon

  const openWorkspace = (path: string) => {
    setSwitcherOpen(false)
    navigate(path)
  }

  const collapseButton = (
    <Button
      variant="ghost"
      size="icon-sm"
      className="cursor-pointer"
      onClick={() => onCollapsedChange(!collapsed)}
    >
      {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
    </Button>
  )

  const workspaceSwitcher = (
    <button
      type="button"
      onClick={() => setSwitcherOpen(true)}
      className={`flex w-full cursor-pointer items-center gap-3 rounded-lg border border-border bg-background text-left transition hover:bg-muted ${
        collapsed ? 'justify-center p-2' : 'p-3'
      }`}
    >
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-lg text-white ${activeWorkspace.colorClass}`}
      >
        <ActiveWorkspaceIcon className="size-5" />
      </span>
      {!collapsed && (
        <>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-foreground">
              {activeWorkspace.label}
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              {activeWorkspace.subtitle}
            </span>
          </span>
          <ChevronRight className="size-3 text-muted-foreground" />
        </>
      )}
    </button>
  )

  return (
    <TooltipProvider>
      <aside
        className={`fixed left-0 top-0 z-40 h-screen border-r border-border bg-card flex flex-col transition-all duration-200 ${
          collapsed ? 'w-[4.5rem]' : 'w-66'
        }`}
      >
        <div
          className={`border-b border-border flex items-center ${
            collapsed ? 'justify-center p-3' : 'justify-between p-4'
          }`}
        >
          {!collapsed && <h1 className="text-lg font-bold text-foreground">HRMS</h1>}
          {collapsed ? (
            <Tooltip>
              <TooltipTrigger delay={0} render={<span />}>
                {collapseButton}
              </TooltipTrigger>
              <TooltipContent side="right">Expand sidebar</TooltipContent>
            </Tooltip>
          ) : (
            collapseButton
          )}
        </div>

        <div className={`border-b border-border ${collapsed ? 'p-2' : 'p-3'}`}>
          {collapsed ? (
            <Tooltip>
              <TooltipTrigger delay={0} render={<span className="flex w-full" />}>
                {workspaceSwitcher}
              </TooltipTrigger>
              <TooltipContent side="right">{activeWorkspace.label}</TooltipContent>
            </Tooltip>
          ) : (
            workspaceSwitcher
          )}
        </div>

        <nav className="flex-1 overflow-y-auto p-2 space-y-4">
          {activeWorkspace.navGroups.map((group) => (
            <div key={group.heading}>
              {!collapsed && (
                <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  {group.heading}
                </p>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <SidebarNavItem key={item.path} item={item} collapsed={collapsed} />
                ))}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      <Dialog open={switcherOpen} onOpenChange={setSwitcherOpen}>
        <DialogContent className="top-[18vh] max-w-[calc(100%-2rem)] translate-y-0 gap-0 overflow-hidden border-border bg-card p-0 text-card-foreground shadow-xl sm:max-w-[680px]">
          <DialogHeader className="border-b border-border px-5 py-4 pr-12">
            <DialogTitle>Switch workspace</DialogTitle>
            <DialogDescription>Choose the product you want to manage</DialogDescription>
          </DialogHeader>

          <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
            {workspaceOptions.map((workspace) => {
              const Icon = workspace.icon
              const isCurrent = workspace.label === activeWorkspace.label
              const firstItemPath = workspace.navGroups[0].items[0].path ?? workspace.path

              return (
                <button
                  key={workspace.label}
                  type="button"
                  onClick={() => openWorkspace(firstItemPath)}
                  className={`min-h-[140px] cursor-pointer rounded-lg border p-4 text-left transition hover:bg-muted ${
                    isCurrent ? 'border-primary bg-secondary' : 'border-border bg-background'
                  }`}
                >
                  <div className="mb-3 flex items-start justify-between">
                    <span
                      className={`flex size-10 items-center justify-center rounded-lg text-white ${workspace.colorClass}`}
                    >
                      <Icon className="size-5" />
                    </span>
                    {isCurrent && (
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                        Current
                      </span>
                    )}
                  </div>
                  <p className="font-semibold text-foreground">{workspace.label}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{workspace.description}</p>
                </button>
              )
            })}
          </div>

          <DialogFooter className="mx-0 mb-0 flex-row justify-start rounded-none border-border bg-card px-5 py-3 sm:justify-start">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Info className="size-4" />
              Available workspaces are based on your assigned role.
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}
