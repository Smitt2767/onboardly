import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'

import { retryDocumentFn } from '@/features/documents/functions/retry-document'
import { dashboardKeys } from '../utils/query-keys'

export function useDashboardRetryDocument() {
  return useMutation({
    meta: {
      invalidates: [dashboardKeys.knowledgeDocs()],
    },
    mutationFn: (documentId: string) => retryDocumentFn({ data: { documentId } }),
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}
