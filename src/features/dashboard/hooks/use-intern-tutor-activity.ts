import { useQuery } from '@tanstack/react-query'

import { getInternTutorActivityFn } from '../functions/get-intern-tutor-activity'
import { dashboardKeys } from '../utils/query-keys'

export function useInternTutorActivity(internId: string, enabled = true) {
  const query = useQuery({
    queryKey: dashboardKeys.internTutorActivity(internId),
    queryFn: () => getInternTutorActivityFn({ data: { internId } }),
    enabled: !!internId && enabled,
  })

  return {
    activity: query.data?.data ?? null,
    isLoading: query.isLoading,
  }
}
