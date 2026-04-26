import { useQuery } from '@tanstack/react-query'

import { getInternDashboardFn } from '@/features/learning/functions/get-intern-dashboard'

import { learnQueryKeys } from '../utils/query-keys'

export function useInternDashboard() {
  return useQuery({
    queryKey: learnQueryKeys.dashboard(),
    queryFn: () => getInternDashboardFn(),
    staleTime: 60_000,
    refetchOnWindowFocus: true,
    select: (d) => d.data,
  })
}
