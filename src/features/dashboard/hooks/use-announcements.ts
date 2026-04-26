import { useQuery } from '@tanstack/react-query'

import { getAnnouncementsFn } from '../functions/get-announcements'
import { dashboardKeys } from '../utils/query-keys'

export function useAnnouncements() {
  const query = useQuery({
    queryKey: dashboardKeys.announcements(),
    queryFn: () => getAnnouncementsFn(),
    staleTime: 60_000,
  })

  return {
    announcements: query.data?.data ?? [],
    isLoading: query.isLoading,
  }
}
