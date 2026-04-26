import { useMutation, useQueryClient } from '@tanstack/react-query'

import { saveDepartmentSettingsFn } from '../functions/save-department-settings'
import { dashboardKeys } from '../utils/query-keys'

export function useSaveDepartmentSettings() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: { name?: string; type?: string; description?: string }) =>
      saveDepartmentSettingsFn({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.settings() })
    },
  })
}
