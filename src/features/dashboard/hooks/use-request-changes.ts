import { useMutation, useQueryClient } from '@tanstack/react-query'

import { requestChangesSubmissionFn } from '../functions/request-changes-submission'
import { dashboardKeys } from '../utils/query-keys'

export function useRequestChanges() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: { submissionId: string; feedbackNote: string }) =>
      requestChangesSubmissionFn({ data: input }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'reviews'] })
      queryClient.invalidateQueries({ queryKey: dashboardKeys.internsList() })
    },
  })
}
