import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'

import { overrideSkillStatusFn } from '../functions/override-skill-status'
import { dashboardKeys } from '../utils/query-keys'

export function useOverrideSkillStatus(internId: string) {
  return useMutation({
    meta: {
      invalidates: [
        dashboardKeys.internProgress(internId),
        dashboardKeys.internProfile(internId),
        dashboardKeys.internsList(),
      ],
    },
    mutationFn: ({ skillId, reason }: { skillId: string; reason: string }) =>
      overrideSkillStatusFn({ data: { internId, skillId, reason } }),
    onSuccess: () => {
      toast.success('Skill marked as complete.')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    },
  })
}
