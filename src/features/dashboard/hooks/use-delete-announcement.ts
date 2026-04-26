import { useMutation, useQueryClient } from '@tanstack/react-query'

import { deleteAnnouncementFn } from '../functions/delete-announcement'
import { dashboardKeys } from '../utils/query-keys'

export function useDeleteAnnouncement() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => deleteAnnouncementFn({ data: { id } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.announcements() })
    },
  })
}
