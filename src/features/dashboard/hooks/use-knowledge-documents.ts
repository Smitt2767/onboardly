import { useQuery } from '@tanstack/react-query'

import { getKnowledgeDocumentsFn } from '@/features/documents/functions/get-knowledge-documents'
import { dashboardKeys } from '../utils/query-keys'

export function useKnowledgeDocuments() {
  const query = useQuery({
    queryKey: dashboardKeys.knowledgeDocs(),
    queryFn: () => getKnowledgeDocumentsFn(),
    refetchInterval: (query) => {
      const docs = query.state.data?.data ?? []
      const hasActive = docs.some((d) => d.status === 'pending' || d.status === 'processing')
      return hasActive ? 5000 : false
    },
  })

  return {
    documents: query.data?.data ?? [],
    isLoading: query.isLoading,
  }
}
