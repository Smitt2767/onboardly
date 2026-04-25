import { useQuery } from '@tanstack/react-query'

import { getCurriculumFn } from '../functions/get-curriculum'
import { curriculumQueryKeys } from './use-curriculum-job-status'

export function useCurriculum() {
  return useQuery({
    queryKey: curriculumQueryKeys.data(),
    queryFn: () => getCurriculumFn(),
    staleTime: 5 * 60 * 1000,
  })
}
