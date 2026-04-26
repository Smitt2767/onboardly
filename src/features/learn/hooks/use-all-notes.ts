import { useQuery } from '@tanstack/react-query'

import { getAllNotesFn } from '@/features/learning/functions/get-all-notes'

import { learnQueryKeys } from '../utils/query-keys'

export function useAllNotes() {
  return useQuery({
    queryKey: learnQueryKeys.allNotes(),
    queryFn: () => getAllNotesFn(),
    staleTime: 30_000,
    refetchOnWindowFocus: true,
    select: (d) => d.data,
  })
}
