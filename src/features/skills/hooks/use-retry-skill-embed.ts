import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'

import { setupQueryKeys } from '@/features/setup/utils/query-keys'
import { retrySkillEmbedFn } from '../functions/retry-skill-embed'

export function useRetrySkillEmbed() {
  return useMutation({
    meta: {
      invalidates: [setupQueryKeys.skillTreeStatus()],
    },
    mutationFn: (skillId: string) => retrySkillEmbedFn({ data: { skillId } }),
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}
