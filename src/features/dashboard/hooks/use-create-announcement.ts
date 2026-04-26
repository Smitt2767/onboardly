import { useMutation, useQueryClient } from '@tanstack/react-query'

import { createAnnouncementFn } from '../functions/create-announcement'
import { dashboardKeys } from '../utils/query-keys'

export function useCreateAnnouncement() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: { title: string; message: string; isPinned: boolean }) =>
      createAnnouncementFn({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.announcements() })
    },
  })
}
