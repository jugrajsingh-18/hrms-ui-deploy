import { type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Card, CardContent, CardHeader, CardTitle } from './card'
import { Button } from './button'
import { cn } from '@/shared/utils'

interface ConfirmDialogProps {
  open: boolean
  title: string
  message: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  variant?: 'default' | 'destructive'
  loading?: boolean
  className?: string
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'destructive',
  loading = false,
  className,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null
  if (typeof document === 'undefined') return null

  // Portaled to <body> so this always paints above other portaled overlays
  // (e.g. a CommonDrawer/Sheet) regardless of where it's rendered in the tree —
  // a plain fixed div tied to its React parent's DOM position can end up
  // stacked behind an already-open drawer's own portal despite matching z-index.
  return createPortal(
    <div className="fixed inset-0 z-99 flex items-center justify-center bg-black/50">
      <Card className="mx-4 w-full max-w-md overflow-hidden">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-muted-foreground">{message}</div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onCancel} disabled={loading}>
              {cancelLabel}
            </Button>
            <Button variant={variant} onClick={onConfirm} disabled={loading}>
              {loading ? `${confirmLabel}...` : confirmLabel}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>,
    document.body,
  )
}
