import { useMutation, useQueryClient } from '@tanstack/react-query'

import { saveInviteSettingsFn } from '../functions/save-invite-settings'
import { dashboardKeys } from '../utils/query-keys'

export function useSaveInviteSettings() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: { expiresAt: Date | null }) => saveInviteSettingsFn({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.settings() })
    },
  })
}
