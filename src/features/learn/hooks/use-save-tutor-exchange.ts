import { useMutation, useQueryClient } from '@tanstack/react-query'
import { saveTutorExchangeFn } from '@/features/learning/functions/save-tutor-exchange'
import { learnQueryKeys } from '../utils/query-keys'

export function useSaveTutorExchange() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: saveTutorExchangeFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: learnQueryKeys.tutorHistory() })
      queryClient.invalidateQueries({ queryKey: learnQueryKeys.tutorRateLimit() })
    },
  })
}
