import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'

import { setupQueryKeys } from '@/features/setup/utils/query-keys'
import { saveSkillTreeFn } from '../functions/save-skill-tree'
import type { SaveSkillTreeInput } from '../schema/save-skill-tree'

export function useSaveSkillTree() {
  return useMutation({
    meta: {
      invalidates: [setupQueryKeys.skillTree(), setupQueryKeys.skillTreeStatus()],
    },
    mutationFn: (data: SaveSkillTreeInput) => saveSkillTreeFn({ data }),
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}
