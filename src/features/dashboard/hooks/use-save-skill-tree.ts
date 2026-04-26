import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'

import { saveSkillTreeFn } from '@/features/skills/functions/save-skill-tree'
import type { SaveSkillTreeInput } from '@/features/skills/schema/save-skill-tree'
import { dashboardKeys } from '../utils/query-keys'

export function useDashboardSaveSkillTree() {
  return useMutation({
    meta: {
      invalidates: [dashboardKeys.skillTree()],
    },
    mutationFn: (data: SaveSkillTreeInput) => saveSkillTreeFn({ data }),
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}
