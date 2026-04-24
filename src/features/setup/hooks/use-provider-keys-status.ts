import { useQuery } from '@tanstack/react-query'

import { getDeptProviderKeysStatusFn } from '../functions/get-dept-provider-keys-status'
import { setupQueryKeys } from '../utils/query-keys'

export function useProviderKeysStatus() {
  return useQuery({
    queryKey: setupQueryKeys.providerKeysStatus(),
    queryFn: () => getDeptProviderKeysStatusFn(),
  })
}
