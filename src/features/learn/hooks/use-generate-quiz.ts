import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'

import { generateQuizFn } from '@/features/learning/functions/generate-quiz'

import { learnQueryKeys } from '../utils/query-keys'

export function useGenerateQuiz(skillId: string) {
  return useMutation({
    mutationFn: () => generateQuizFn({ data: { skillId } }),
    meta: {
      invalidates: [learnQueryKeys.quizStatus(skillId), learnQueryKeys.skillDetail(skillId)],
    },
    onError: (err: Error) => toast.error(err.message),
  })
}
