import { useQuery } from '@tanstack/react-query'

import { getInternSubmissionsFn } from '../functions/get-intern-submissions'
import { dashboardKeys } from '../utils/query-keys'

export function useInternSubmissions(internId: string, enabled = true) {
  const query = useQuery({
    queryKey: dashboardKeys.internSubmissions(internId),
    queryFn: () => getInternSubmissionsFn({ data: { internId } }),
    enabled: !!internId && enabled,
  })

  return {
    submissions: query.data?.data ?? [],
    isLoading: query.isLoading,
  }
}
