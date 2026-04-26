import { useMutation, useQueryClient } from '@tanstack/react-query'

import { skipDailyCheckInFn } from '@/features/learning/functions/skip-daily-check-in'

import { learnQueryKeys } from '../utils/query-keys'

export function useSkipCheckIn() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => skipDailyCheckInFn(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: learnQueryKeys.dashboard() })
    },
  })
}
