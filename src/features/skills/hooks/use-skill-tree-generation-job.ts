import { useQuery } from '@tanstack/react-query'
import { getSkillTreeGenerationJobFn } from '../functions/get-skill-tree-generation-job'

export function useSkillTreeGenerationJob(jobId: string | null) {
  return useQuery({
    queryKey: ['skill-tree-generation-job', jobId],
    queryFn: () => getSkillTreeGenerationJobFn({ data: { jobId: jobId! } }),
    enabled: !!jobId,
    refetchInterval: (query) => {
      const status = query.state.data?.data.job?.status
      if (status === 'complete' || status === 'failed') return false
      return 4000
    },
  })
}
