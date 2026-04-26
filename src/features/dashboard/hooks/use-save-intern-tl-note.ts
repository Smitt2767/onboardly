import { useMutation } from '@tanstack/react-query'

import { saveInternTlNoteFn } from '../functions/save-intern-tl-note'
import { dashboardKeys } from '../utils/query-keys'

export function useSaveInternTlNote(internId: string) {
  return useMutation({
    meta: {
      invalidates: [dashboardKeys.internTlNote(internId)],
    },
    mutationFn: (content: string) => saveInternTlNoteFn({ data: { internId, content } }),
  })
}
