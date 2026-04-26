import { useQuery } from '@tanstack/react-query'

import { getReviewsFn } from '../functions/get-reviews'
import { dashboardKeys } from '../utils/query-keys'

export type ReviewStatusFilter = 'all' | 'pending' | 'approved' | 'changes_requested'

export function useReviews(status: ReviewStatusFilter = 'all') {
  const query = useQuery({
    queryKey: dashboardKeys.reviews(status),
    queryFn: () => getReviewsFn({ data: { status } }),
    refetchInterval: 30_000,
    staleTime: 30_000,
  })

  return {
    reviews: query.data?.data ?? [],
    isLoading: query.isLoading,
  }
}
