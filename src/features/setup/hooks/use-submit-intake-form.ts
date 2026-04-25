import { useMutation } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { toast } from 'sonner'

import { submitIntakeFormFn } from '../functions/submit-intake-form'
import type { SubmitIntakeFormInput } from '../schema/submit-intake-form'

export function useSubmitIntakeForm() {
  const router = useRouter()

  return useMutation({
    mutationFn: (data: SubmitIntakeFormInput) => submitIntakeFormFn({ data }),
    onSuccess: async () => {
      await router.navigate({ to: '/onboarding/pending' })
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })
}
