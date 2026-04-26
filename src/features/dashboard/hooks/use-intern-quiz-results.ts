import { useQuery } from '@tanstack/react-query'

import { getInternQuizResultsFn } from '../functions/get-intern-quiz-results'
import { dashboardKeys } from '../utils/query-keys'

export function useInternQuizResults(internId: string, enabled = true) {
  const query = useQuery({
    queryKey: dashboardKeys.internQuizResults(internId),
    queryFn: () => getInternQuizResultsFn({ data: { internId } }),
    enabled: !!internId && enabled,
  })

  return {
    attempts: query.data?.data ?? [],
    isLoading: query.isLoading,
  }
}
