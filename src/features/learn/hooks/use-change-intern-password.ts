import { useMutation } from '@tanstack/react-query'

import { changeInternPasswordFn } from '@/features/learning/functions/change-intern-password'

export function useChangeInternPassword() {
  return useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) =>
      changeInternPasswordFn({ data }),
  })
}
