import { useMutation, useQueryClient } from '@tanstack/react-query'

import { regenerateInviteLinkFn } from '../functions/regenerate-invite-link'
import { dashboardKeys } from '../utils/query-keys'

export function useRegenerateInviteLink() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => regenerateInviteLinkFn(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.settings() })
    },
  })
}
