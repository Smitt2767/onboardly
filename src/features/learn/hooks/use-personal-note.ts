import { useQuery } from '@tanstack/react-query'

import { getPersonalNoteFn } from '@/features/learning/functions/get-personal-note'

import { learnQueryKeys } from '../utils/query-keys'

export function usePersonalNote(skillId: string) {
  return useQuery({
    queryKey: learnQueryKeys.personalNote(skillId),
    queryFn: () => getPersonalNoteFn({ data: { skillId } }),
    staleTime: 5 * 60 * 1000,
    select: (d) => d.data.note,
  })
}
