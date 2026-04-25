import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'

import { markSelfCompleteFn } from '@/features/learning/functions/mark-self-complete'

import { learnQueryKeys } from '../utils/query-keys'

export function useMarkSelfComplete(skillId: string) {
  return useMutation({
    mutationFn: () => markSelfCompleteFn({ data: { skillId } }),
    meta: { invalidates: [learnQueryKeys.skillDetail(skillId)] },
    onError: (err: Error) => toast.error(err.message),
  })
}
