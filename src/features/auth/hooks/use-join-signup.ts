import { signUp } from '@/lib/auth/auth-client'
import { useRouter } from '@tanstack/react-router'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'

export type JoinSignupPayload = {
  name: string
  email: string
  password: string
  inviteToken: string
}

export function useJoinSignup() {
  const router = useRouter()

  return useMutation({
    mutationFn: async (data: JoinSignupPayload) => {
      const { error } = await (signUp.email as any)({
        name: data.name,
        email: data.email,
        password: data.password,
        inviteToken: data.inviteToken,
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
