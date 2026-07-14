import { ReactNode } from 'react'

export type CommonDrawerSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl'

export interface CommonDrawerProps {
  open: boolean
  title: string
  subtitle?: string
  icon?: ReactNode
  children: ReactNode
  footer?: ReactNode
  loading?: boolean
  loadingContent?: ReactNode
  loadingLabel?: string
  size?: CommonDrawerSize
  /** Overrides preset `size` width. Use `!` modifiers to beat Sheet defaults when needed. */
  widthClassName?: string
  className?: string
  bodyClassName?: string
  closeLabel?: string
  onClose: () => void
}

export interface CommonDrawerLoadingStateProps {
  loadingLabel: string
}
