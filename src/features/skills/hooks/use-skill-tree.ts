import { useQuery } from '@tanstack/react-query'

import { setupQueryKeys } from '@/features/setup/utils/query-keys'
import { getSkillTreeFn } from '../functions/get-skill-tree'

export function useSkillTree() {
  const query = useQuery({
    queryKey: setupQueryKeys.skillTree(),
    queryFn: () => getSkillTreeFn(),
  })

  return {
    data: query.data?.data ?? null,
    isLoading: query.isLoading,
  }
}
