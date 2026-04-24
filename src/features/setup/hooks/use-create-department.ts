import { useMutation } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { toast } from 'sonner'

import { createDepartmentFn } from '../functions/create-department'
import type { CreateDepartmentInput } from '../schema/create-department'

export function useCreateDepartment() {
  const router = useRouter()

  return useMutation({
    mutationFn: (data: CreateDepartmentInput) => createDepartmentFn({ data }),
    onSuccess: async () => {
      toast.success('Department created!')
      await router.navigate({ to: '/setup/ai' })
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })
}
