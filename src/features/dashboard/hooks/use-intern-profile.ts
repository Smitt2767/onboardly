import { useQuery } from '@tanstack/react-query'

import { getInternProfileFn } from '../functions/get-intern-profile'
import { dashboardKeys } from '../utils/query-keys'

export function useInternProfile(internId: string) {
  const query = useQuery({
    queryKey: dashboardKeys.internProfile(internId),
    queryFn: () => getInternProfileFn({ data: { internId } }),
    enabled: !!internId,
  })

  return {
    profile: query.data?.data ?? null,
    isLoading: query.isLoading,
  }
}
