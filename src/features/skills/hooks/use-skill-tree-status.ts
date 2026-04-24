import { useQuery } from '@tanstack/react-query'

import { setupQueryKeys } from '@/features/setup/utils/query-keys'
import { getSkillTreeStatusFn } from '../functions/get-skill-tree-status'

export function useSkillTreeStatus(enabled = false) {
  const query = useQuery({
    queryKey: setupQueryKeys.skillTreeStatus(),
    queryFn: () => getSkillTreeStatusFn(),
    enabled,
    refetchInterval: (query) => {
      const skills = query.state.data?.data ?? []
      const hasActive = skills.some(
        (s) => s.embedStatus === 'pending' || s.embedStatus === 'processing',
      )
      return hasActive ? 4000 : false
    },
  })

  const skills = query.data?.data ?? []
  const ready = skills.filter((s) => s.embedStatus === 'ready').length
  const pending = skills.filter((s) => s.embedStatus === 'pending' || s.embedStatus === 'processing').length
  const failed = skills.filter((s) => s.embedStatus === 'failed').length

  return {
    skills,
    isLoading: query.isLoading,
    summary: { ready, pending, failed, total: skills.length },
    allDone: skills.length > 0 && pending === 0,
  }
}
