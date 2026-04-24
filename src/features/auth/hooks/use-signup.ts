import { signUp } from '@/lib/auth/auth-client'
import { useRouter } from '@tanstack/react-router'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'

export type SignupPayload = {
  name: string
  email: string
  password: string
}

export function useSignup() {
  const router = useRouter()

  return useMutation({
    mutationFn: async (data: SignupPayload) => {
      const { error } = await signUp.email({
        name: data.name,
        email: data.email,
        password: data.password,
      })

      if (error) throw new Error(error.message ?? 'Something went wrong. Please try again.')
    },
    onSuccess: async () => {
      toast.success('Account created! Please log in to continue.')
      await router.navigate({ to: '/login' })
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })
}
