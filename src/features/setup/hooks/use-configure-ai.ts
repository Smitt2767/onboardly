import { useMutation } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { toast } from 'sonner'

import { saveDeptProviderKeyFn } from '../functions/save-provider-key'
import { setupQueryKeys } from '../utils/query-keys'
import { useTestProviderKey } from './use-test-provider-key'

export function useConfigureAi() {
  const router = useRouter()
  const { mutateAsync: testProviderKey } = useTestProviderKey()

  return useMutation({
    meta: {
      invalidates: [setupQueryKeys.providerKeysStatus()],
    },
    mutationFn: async (apiKey: string) => {
      await saveDeptProviderKeyFn({ data: { provider: 'google', apiKey } })
      const result = await testProviderKey('google')
      if (!result.data.success) {
        throw new Error('API key is invalid. Please check your key and try again.')
      }
      return result
    },
    onSuccess: async () => {
      toast.success('API key verified!')
      await router.navigate({ to: '/setup/knowledge' })
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })
}
