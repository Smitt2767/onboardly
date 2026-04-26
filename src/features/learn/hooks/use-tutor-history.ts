import { useQuery } from '@tanstack/react-query'
import { getTutorHistoryFn, getTutorHistoryBySkillFn } from '@/features/learning/functions/get-tutor-history'
import { learnQueryKeys } from '../utils/query-keys'

export function useTutorHistory() {
  return useQuery({
    queryKey: learnQueryKeys.tutorHistory(),
    queryFn: () => getTutorHistoryFn(),
    staleTime: 0,
    select: (d) => d.data,
  })
}

export function useTutorHistoryBySkill(skillId: string) {
  return useQuery({
    queryKey: learnQueryKeys.tutorHistoryBySkill(skillId),
    queryFn: () => getTutorHistoryBySkillFn({ data: { skillId } }),
    staleTime: 0,
    select: (d) => d.data,
  })
}
