import { useMutation, useQueryClient } from '@tanstack/react-query'

import { markAllAnnouncementsReadFn } from '@/features/learning/functions/mark-all-announcements-read'

import { learnQueryKeys } from '../utils/query-keys'

export function useMarkAllAnnouncementsRead() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => markAllAnnouncementsReadFn(),
    onMutate: async () => {
      const key = learnQueryKeys.announcements()
      await queryClient.cancelQueries({ queryKey: key })
      const prev = queryClient.getQueryData(key)

      queryClient.setQueryData(key, (old: any) => {
        if (!old?.data) return old
        return {
          ...old,
          data: old.data.map((a: any) => ({ ...a, isRead: true })),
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
