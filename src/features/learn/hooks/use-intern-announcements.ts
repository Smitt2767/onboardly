import { useQuery } from '@tanstack/react-query'

import { getInternAnnouncementsFn } from '@/features/learning/functions/get-intern-announcements'

import { learnQueryKeys } from '../utils/query-keys'

export function useInternAnnouncements() {
  return useQuery({
    queryKey: learnQueryKeys.announcements(),
    queryFn: () => getInternAnnouncementsFn(),
    staleTime: 60_000,
    select: (d) => d.data,
  })
}
