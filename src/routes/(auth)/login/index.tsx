import { createFileRoute } from '@tanstack/react-router'

import { LoginForm } from '@/features/auth/components/login-form'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(auth)/login/')({
  head: () => {
    const { meta, links } = seo({
      title: 'Log in to Onboardly',
      description: 'Log in to your Onboardly account.',
      url: '/login',
      noIndex: true,
    })
    return { meta, links }
  },
  component: LoginPage,
})

function LoginPage() {
  return <LoginForm />
}
