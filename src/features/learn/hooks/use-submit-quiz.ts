import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'

import { submitQuizFn } from '@/features/learning/functions/submit-quiz'

import { learnQueryKeys } from '../utils/query-keys'

export function useSubmitQuiz(skillId: string) {
  return useMutation({
    mutationFn: ({ quizId, answers }: { quizId: string; answers: number[] }) =>
      submitQuizFn({ data: { skillId, quizId, answers } }),
    meta: { invalidates: [learnQueryKeys.skillDetail(skillId)] },
    onError: (err: Error) => toast.error(err.message),
  })
}
