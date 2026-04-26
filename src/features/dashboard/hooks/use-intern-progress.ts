import { useQuery } from '@tanstack/react-query'

import { getInternProgressFn } from '../functions/get-intern-progress'
import { dashboardKeys } from '../utils/query-keys'

export function useInternProgress(internId: string, enabled = true) {
  const query = useQuery({
    queryKey: dashboardKeys.internProgress(internId),
    queryFn: () => getInternProgressFn({ data: { internId } }),
    enabled: !!internId && enabled,
  })

  return {
    progress: query.data?.data ?? [],
    isLoading: query.isLoading,
  }
}
