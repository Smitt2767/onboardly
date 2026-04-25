import { useQuery } from '@tanstack/react-query'

import { getSkillDetailFn } from '@/features/learning/functions/get-skill-detail'

import { learnQueryKeys } from '../utils/query-keys'

export function useSkillDetail(skillId: string) {
  return useQuery({
    queryKey: learnQueryKeys.skillDetail(skillId),
    queryFn: () => getSkillDetailFn({ data: { skillId } }),
    staleTime: 60 * 1000,
    refetchInterval: (query) => {
      const p = query.state.data?.data?.progress
      if (p?.lessonStatus === 'generating' || p?.quizStatus === 'generating') return 3000
      return false
    },
  })
}
