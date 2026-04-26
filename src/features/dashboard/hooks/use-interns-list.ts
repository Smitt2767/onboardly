import { useQuery } from '@tanstack/react-query'

import { getInternsListFn } from '../functions/get-interns-list'
import { dashboardKeys } from '../utils/query-keys'

export function useInternsList() {
  const query = useQuery({
    queryKey: dashboardKeys.internsList(),
    queryFn: () => getInternsListFn(),
    refetchInterval: 60_000,
  })

  return {
    cohort: query.data?.data.cohort ?? null,
    interns: query.data?.data.interns ?? [],
    isLoading: query.isLoading,
  }
}
