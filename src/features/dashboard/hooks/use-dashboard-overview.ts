import { useQuery } from '@tanstack/react-query'

import { getDashboardOverviewFn } from '../functions/get-dashboard-overview'
import { dashboardKeys } from '../utils/query-keys'

export function useDashboardOverview() {
  const query = useQuery({
    queryKey: dashboardKeys.overview(),
    queryFn: () => getDashboardOverviewFn(),
    refetchInterval: 60_000,
  })

  return {
    data: query.data?.data ?? null,
    isLoading: query.isLoading,
  }
}
