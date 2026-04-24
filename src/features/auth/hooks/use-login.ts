import { signIn } from '@/lib/auth/auth-client'
import { useMutation } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { toast } from 'sonner'

export type LoginPayload = {
  email: string
  password: string
}

export function useLogin() {
  const router = useRouter()

  return useMutation({
    mutationFn: async (data: LoginPayload) => {
      const { error } = await signIn.email({
        email: data.email,
        password: data.password,
      })

      if (error) throw new Error(error.message ?? 'Something went wrong. Please try again.')
    },
    onSuccess: async () => {
      await router.navigate({ to: '/dashboard' })
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })
}
