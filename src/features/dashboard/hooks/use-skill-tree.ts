import { useQuery } from '@tanstack/react-query'

import { getSkillTreeFn } from '@/features/skills/functions/get-skill-tree'
import { dashboardKeys } from '../utils/query-keys'

export function useDashboardSkillTree() {
  const query = useQuery({
    queryKey: dashboardKeys.skillTree(),
    queryFn: () => getSkillTreeFn(),
  })

  return {
    data: query.data?.data ?? null,
    isLoading: query.isLoading,
  }
}
