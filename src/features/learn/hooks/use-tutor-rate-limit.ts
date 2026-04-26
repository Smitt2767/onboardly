import { useQuery } from '@tanstack/react-query'
import { getTutorRateLimitStatusFn } from '@/features/learning/functions/get-tutor-rate-limit-status'
import { learnQueryKeys } from '../utils/query-keys'

export function useTutorRateLimit() {
  return useQuery({
    queryKey: learnQueryKeys.tutorRateLimit(),
    queryFn: () => getTutorRateLimitStatusFn(),
    staleTime: 60_000,
    select: (d) => d.data,
  })
}
