import { signOut } from '@/lib/auth/auth-client'
import { useMutation } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { toast } from 'sonner'

export function useLogout() {
  const router = useRouter()

  return useMutation({
    mutationFn: () => signOut(),
    onSuccess: () => router.navigate({ to: '/' }),
    onError: () => toast.error('Failed to sign out. Please try again.'),
  })
}
