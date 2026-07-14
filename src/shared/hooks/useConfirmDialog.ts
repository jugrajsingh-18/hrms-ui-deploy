import { useCallback, useState } from 'react'

type ConfirmVariant = 'default' | 'destructive'

type ConfirmDialogState = {
  open: boolean
  title: string
  message: React.ReactNode
  confirmLabel: string
  variant: ConfirmVariant
  loading: boolean
  onConfirm: () => void | Promise<void>
}

const initialState: ConfirmDialogState = {
  open: false,
  title: '',
  message: '',
  confirmLabel: 'Confirm',
  variant: 'default',
  loading: false,
  onConfirm: () => {},
}

export function useConfirmDialog() {
  const [dialog, setDialog] = useState(initialState)

  const openConfirm = useCallback((options: Omit<ConfirmDialogState, 'open' | 'loading'>) => {
    setDialog({
      ...options,
      open: true,
      loading: false,
    })
  }, [])

  const closeConfirm = useCallback(() => {
    setDialog(initialState)
  }, [])

  const confirm = useCallback(async () => {
    setDialog((p) => ({
      ...p,
      loading: true,
    }))

    await dialog.onConfirm()

    setDialog(initialState)
  }, [dialog])

  return {
    dialog,
    openConfirm,
    closeConfirm,
    confirm,
  }
}
