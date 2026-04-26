import { signOut } from '@/lib/auth/auth-client'
import { useMutation } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { toast } from 'sonner'

import { deleteDepartmentFn } from '../functions/delete-department'

export function useDeleteDepartment() {
  const router = useRouter()

  return useMutation({
    mutationFn: (data: { confirmName: string }) => deleteDepartmentFn({ data }),
    onSuccess: async () => {
      toast.success('Department deleted.')
      await signOut()
      router.navigate({ to: '/' })
    },
  })
}
