import { useQuery } from '@tanstack/react-query'

import { getCurriculumJobStatusFn } from '../functions/get-curriculum-job-status'

export const curriculumQueryKeys = {
  data: () => ['curriculum', 'data'] as const,
  jobStatus: () => ['curriculum', 'jobStatus'] as const,
}

export function useCurriculumJobStatus() {
  return useQuery({
    queryKey: curriculumQueryKeys.jobStatus(),
    queryFn: () => getCurriculumJobStatusFn(),
    refetchInterval: (query) => {
      const status = query.state.data?.data.job?.status
      if (status === 'complete' || status === 'failed') return false
      return 4000
    },
  })
}
