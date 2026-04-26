import { useMutation, useQueryClient } from '@tanstack/react-query'

import { submitDailyCheckInFn } from '@/features/learning/functions/submit-daily-check-in'

import { learnQueryKeys } from '../utils/query-keys'

export function useSubmitCheckIn() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: { mood: 'lost' | 'getting_there' | 'confident' | 'flying'; blocker?: string }) =>
      submitDailyCheckInFn({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: learnQueryKeys.dashboard() })
    },
  })
}
