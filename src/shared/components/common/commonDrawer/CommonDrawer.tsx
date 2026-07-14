import { X } from 'lucide-react'
import { CommonDrawerLoadingState } from '@/shared/components/common/commonDrawer/CommonDrawerLoadingState'
import { Button } from '@/shared/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/shared/components/ui/sheet'
import { cn } from '@/shared/utils'
import { CommonDrawerProps, CommonDrawerSize } from './commonDrawer.types'

const drawerSizeClass: Record<CommonDrawerSize, string> = {
  sm: 'w-full sm:max-w-sm',
  md: 'w-full sm:max-w-[480px]',
  lg: 'w-full sm:max-w-xl',
  xl: 'w-full sm:max-w-4xl',
  '2xl': 'sm:max-w-6xl',
}

export function CommonDrawer({
  open,
  title,
  subtitle,
  icon,
  children,
  footer,
  loading = false,
  loadingContent,
  loadingLabel = 'Loading details...',
  size = 'md',
  widthClassName,
  className,
  bodyClassName,
  closeLabel = 'Close drawer',
  onClose,
}: CommonDrawerProps) {
  return (
    <Sheet
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          onClose()
        }
      }}
    >
      <SheetContent
        side="right"
        showCloseButton={false}
        className={cn(
          'gap-0 border-l border-border bg-card p-0 text-card-foreground',
          widthClassName ?? drawerSizeClass[size],
          className,
        )}
      >
        <SheetHeader className="flex min-h-16 flex-row items-start justify-between gap-3 border-b border-border px-5 py-4">
          <div className="flex min-w-0 items-start gap-3">
            {icon ? (
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-violet-500/80 text-white">
                {icon}
              </span>
            ) : null}
            <div className="min-w-0">
              <SheetTitle className="break-all text-base font-bold leading-snug text-foreground">
                {title}
              </SheetTitle>
              {subtitle ? (
                <SheetDescription className="truncate text-xs text-muted-foreground">
                  {subtitle}
                </SheetDescription>
              ) : null}
            </div>
          </div>

          <Button variant="outline" size="icon-lg" aria-label={closeLabel} onClick={onClose}>
            <X className="size-4" />
          </Button>
        </SheetHeader>

        <div className={cn('flex-1 overflow-y-auto px-5 py-5', bodyClassName)}>
          {loading
            ? (loadingContent ?? <CommonDrawerLoadingState loadingLabel={loadingLabel} />)
            : children}
        </div>

        {footer && !loading ? (
          <SheetFooter className="mt-0 flex-row items-center justify-end gap-2 border-t border-border px-5 py-4">
            {footer}
          </SheetFooter>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
