import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'

import { savePersonalNoteFn } from '@/features/learning/functions/save-personal-note'

import { learnQueryKeys } from '../utils/query-keys'

export function useSavePersonalNote(skillId: string) {
  return useMutation({
    mutationFn: (vars: { content: string; isShared: boolean }) =>
      savePersonalNoteFn({ data: { skillId, ...vars } }),
    meta: { invalidates: [learnQueryKeys.personalNote(skillId)] },
    onError: (err: Error) => toast.error(err.message),
  })
}
