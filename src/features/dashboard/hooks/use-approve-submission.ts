import { useMutation, useQueryClient } from '@tanstack/react-query'

import { approveSubmissionFn } from '../functions/approve-submission'
import { dashboardKeys } from '../utils/query-keys'

export function useApproveSubmission() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (submissionId: string) =>
      approveSubmissionFn({ data: { submissionId } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'reviews'] })
      queryClient.invalidateQueries({ queryKey: dashboardKeys.internsList() })
    },
  })
}
