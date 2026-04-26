import { useMutation } from '@tanstack/react-query'

import { updateInternProfileFn } from '@/features/learning/functions/update-intern-profile'
import { authClient } from '@/lib/auth/auth-client'

export function useUpdateInternProfile() {
  return useMutation({
    mutationFn: (name: string) => updateInternProfileFn({ data: { name } }),
    onSuccess: () => {
      authClient.$store.notify('$sessionSignal')
    },
  })
}
