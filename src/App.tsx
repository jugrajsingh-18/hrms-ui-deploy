import { BrowserRouter } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { ErrorBoundary } from '@/shared/components/error-boundary'
import { Toaster } from '@/shared/components/ui/sonner'
import { AuthInit } from '@/features/auth/components/AuthInit'
import { AppRouter } from '@/routes/AppRouter'
import { queryClient } from '@/lib/queryClient'

export default function App() {
  return (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <ErrorBoundary>
          <AuthInit>
            <AppRouter />
            <Toaster richColors closeButton position="top-right" />
          </AuthInit>
        </ErrorBoundary>
      </QueryClientProvider>
    </BrowserRouter>
  )
}
