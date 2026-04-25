import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'

import { submitTaskFn } from '@/features/learning/functions/submit-task'

import { learnQueryKeys } from '../utils/query-keys'

type SubmitTaskVars = {
  submissionType: 'written' | 'code'
  writtenContent: string
  externalLink?: string
}

export function useSubmitTask(skillId: string) {
  return useMutation({
    mutationFn: (vars: SubmitTaskVars) => submitTaskFn({ data: { skillId, ...vars } }),
    meta: { invalidates: [learnQueryKeys.skillDetail(skillId)] },
    onError: (err: Error) => toast.error(err.message),
  })
}
