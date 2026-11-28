import { QueryClient } from '@tanstack/react-query'
import { NotFoundError } from './scansApi'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => !(error instanceof NotFoundError) && failureCount < 2,
    },
  },
})
