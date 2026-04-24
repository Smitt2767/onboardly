import { useQuery } from '@tanstack/react-query'

import { getDocumentsStatusFn } from '../functions/get-documents-status'
import { setupQueryKeys } from '@/features/setup/utils/query-keys'

export function useDocuments() {
  const query = useQuery({
    queryKey: setupQueryKeys.documents(),
    queryFn: () => getDocumentsStatusFn(),
    refetchInterval: (query) => {
      const docs = query.state.data?.data ?? []
      const hasActive = docs.some((d) => d.status === 'pending' || d.status === 'processing')
      return hasActive ? 3000 : false
    },
  })

  return {
    documents: query.data?.data ?? [],
    isLoading: query.isLoading,
    refetch: query.refetch,
  }
}
