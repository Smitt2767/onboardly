import { useQuery } from '@tanstack/react-query'

import { getQuizStatusesFn } from '@/features/learning/functions/get-quiz-statuses'

import { learnQueryKeys } from '../utils/query-keys'

export function useQuizStatuses() {
  return useQuery({
    queryKey: learnQueryKeys.quizStatuses(),
    queryFn: () => getQuizStatusesFn(),
    staleTime: 60 * 1000,
  })
}
