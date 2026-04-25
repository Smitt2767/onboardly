import { useQuery } from '@tanstack/react-query'

import { getLessonStatusFn } from '@/features/learning/functions/get-lesson-status'

import { learnQueryKeys } from '../utils/query-keys'

export function useLessonStatuses() {
  return useQuery({
    queryKey: learnQueryKeys.lessonStatuses(),
    queryFn: () => getLessonStatusFn(),
    staleTime: 60 * 1000,
  })
}
