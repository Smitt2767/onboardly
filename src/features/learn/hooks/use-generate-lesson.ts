import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'

import { generateLessonFn } from '@/features/learning/functions/generate-lesson'

import { learnQueryKeys } from '../utils/query-keys'

export function useGenerateLesson(skillId: string) {
  return useMutation({
    mutationFn: (regenerateNote?: string) =>
      generateLessonFn({ data: { skillId, ...(regenerateNote ? { regenerateNote } : {}) } }),
    meta: { invalidates: [learnQueryKeys.skillDetail(skillId)] },
    onError: (err: Error) => toast.error(err.message),
  })
}
