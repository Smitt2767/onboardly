import { useQuery } from '@tanstack/react-query'

import { getLessonContentFn } from '@/features/learning/functions/get-lesson-content'
import type { LessonStatus } from '@/lib/constants/enums'

import { learnQueryKeys } from '../utils/query-keys'

export function useLessonContent(skillId: string, lessonStatus: LessonStatus) {
  return useQuery({
    queryKey: learnQueryKeys.lessonContent(skillId),
    queryFn: () => getLessonContentFn({ data: { skillId } }),
    enabled: lessonStatus === 'ready',
    staleTime: 10 * 60 * 1000,
  })
}
