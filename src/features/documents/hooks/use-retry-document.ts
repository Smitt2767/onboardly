import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'

import { setupQueryKeys } from '@/features/setup/utils/query-keys'
import { retryDocumentFn } from '../functions/retry-document'

export function useRetryDocument() {
  return useMutation({
    meta: {
      invalidates: [setupQueryKeys.documents()],
    },
    mutationFn: (documentId: string) => retryDocumentFn({ data: { documentId } }),
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}
