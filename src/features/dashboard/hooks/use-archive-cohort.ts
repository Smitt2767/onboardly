import { useMutation, useQueryClient } from '@tanstack/react-query'

import { archiveCohortFn } from '../functions/archive-cohort'
import { dashboardKeys } from '../utils/query-keys'

export function useArchiveCohort() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: { newCohortName: string }) => archiveCohortFn({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.settings() })
    },
  })
}
