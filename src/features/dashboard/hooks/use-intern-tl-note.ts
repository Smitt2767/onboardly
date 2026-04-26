import { useQuery } from '@tanstack/react-query'

import { getInternTlNoteFn } from '../functions/get-intern-tl-note'
import { dashboardKeys } from '../utils/query-keys'

export function useInternTlNote(internId: string, enabled = true) {
  const query = useQuery({
    queryKey: dashboardKeys.internTlNote(internId),
    queryFn: () => getInternTlNoteFn({ data: { internId } }),
    enabled: !!internId && enabled,
  })

  return {
    content: query.data?.data.content ?? '',
    isLoading: query.isLoading,
  }
}
