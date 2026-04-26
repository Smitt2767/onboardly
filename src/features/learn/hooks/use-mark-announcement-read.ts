import { useMutation, useQueryClient } from '@tanstack/react-query'

import { markAnnouncementReadFn } from '@/features/learning/functions/mark-announcement-read'

import { learnQueryKeys } from '../utils/query-keys'

export function useMarkAnnouncementRead() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (announcementId: string) =>
      markAnnouncementReadFn({ data: { announcementId } }),
    onMutate: async (announcementId) => {
      const key = learnQueryKeys.announcements()
      await queryClient.cancelQueries({ queryKey: key })
      const prev = queryClient.getQueryData(key)

      queryClient.setQueryData(key, (old: any) => {
        if (!old?.data) return old
        return {
          ...old,
          data: old.data.map((a: any) =>
            a.id === announcementId ? { ...a, isRead: true } : a,
          ),
        }
      })

      return { prev }
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) {
        queryClient.setQueryData(learnQueryKeys.announcements(), ctx.prev)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: learnQueryKeys.announcements() })
    },
  })
}
