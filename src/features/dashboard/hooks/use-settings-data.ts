import { useQuery } from '@tanstack/react-query'

import { getSettingsDataFn } from '../functions/get-settings-data'
import { dashboardKeys } from '../utils/query-keys'

export function useSettingsData() {
  const query = useQuery({
    queryKey: dashboardKeys.settings(),
    queryFn: () => getSettingsDataFn(),
    staleTime: 5 * 60_000,
  })

  return {
    settings: query.data?.data ?? null,
    isLoading: query.isLoading,
  }
}
