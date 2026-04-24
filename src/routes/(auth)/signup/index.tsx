import { createFileRoute } from '@tanstack/react-router'

import { SignupForm } from '@/features/auth/components/signup-form'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(auth)/signup/')({
  head: () => {
    const { meta, links } = seo({
      title: 'Create your account',
      description:
        'Sign up for Onboardly and start onboarding your interns with AI-powered learning paths.',
      url: '/signup',
      noIndex: true,
    })
    return { meta, links }
  },
  component: SignupPage,
})

function SignupPage() {
  return <SignupForm />
}
