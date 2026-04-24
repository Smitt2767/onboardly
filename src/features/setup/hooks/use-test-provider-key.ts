import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'

import type { Provider } from '@/lib/constants/enums'

import { testProviderKeyFn } from '../functions/test-provider-key'
import { setupQueryKeys } from '../utils/query-keys'

export function useTestProviderKey() {
  return useMutation({
    meta: {
      invalidates: [setupQueryKeys.providerKeysStatus()],
    },
    mutationFn: (provider: Provider) => testProviderKeyFn({ data: { provider } }),
    onError: (error) => {
      toast.error(error.message)
    },
  })
}
