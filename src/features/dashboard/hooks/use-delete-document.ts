import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'

import { deleteDocumentFn } from '@/features/documents/functions/delete-document'
import { dashboardKeys } from '../utils/query-keys'

export function useDeleteDocument() {
  return useMutation({
    meta: {
      invalidates: [dashboardKeys.knowledgeDocs()],
    },
    mutationFn: (documentId: string) => deleteDocumentFn({ data: { documentId } }),
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}
