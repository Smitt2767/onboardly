import type { Provider } from '@/lib/constants/enums'
import { saveDeptProviderKeyFn } from '@/features/setup/functions/save-provider-key'
import { testProviderKeyFn } from '@/features/setup/functions/test-provider-key'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { dashboardKeys } from '../utils/query-keys'

export function useUpdateProviderKey() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ provider, apiKey }: { provider: Provider; apiKey: string }) => {
      await saveDeptProviderKeyFn({ data: { provider, apiKey } })
      return testProviderKeyFn({ data: { provider } })
    },
    onSuccess: (result) => {
      const status = result.data.keyStatus
      if (status === 'active') {
        toast.success('API key verified and saved.')
      } else {
        toast.error('API key saved but verification failed. Check the key and try again.')
      }
      queryClient.invalidateQueries({ queryKey: dashboardKeys.settings() })
    },
    onError: () => {
      toast.error('Failed to save API key.')
    },
  })
}
