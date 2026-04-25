import { useQuery } from '@tanstack/react-query'

import { getQuizStatusFn } from '@/features/learning/functions/get-quiz-status'

import { learnQueryKeys } from '../utils/query-keys'

export function useQuizStatus(skillId: string) {
  return useQuery({
    queryKey: learnQueryKeys.quizStatus(skillId),
    queryFn: () => getQuizStatusFn({ data: { skillId } }),
    staleTime: 30 * 1000,
    refetchInterval: (query) => {
      const status = query.state.data?.data?.quizStatus
      return status === 'generating' ? 3000 : false
    },
    select: (d) => d.data,
  })
}
