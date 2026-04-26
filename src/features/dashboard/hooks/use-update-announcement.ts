import { useMutation, useQueryClient } from '@tanstack/react-query'

import { updateAnnouncementFn } from '../functions/update-announcement'
import { dashboardKeys } from '../utils/query-keys'

export function useUpdateAnnouncement() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: {
      id: string
      title?: string
      message?: string
      isPinned?: boolean
    }) => updateAnnouncementFn({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.announcements() })
    },
  })
}
