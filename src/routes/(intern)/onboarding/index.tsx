import { createFileRoute, redirect } from '@tanstack/react-router'

import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(intern)/onboarding/')({
  beforeLoad: async ({ context }) => {
    if (context.session.session.activeDepartmentId) {
      throw redirect({ to: '/learn' })
    }
    return { session: context.session, user: context.session.user }
  },
  head: () => ({
    ...seo({ title: 'Onboarding', noIndex: true }),
  }),
  component: OnboardingPage,
})

function OnboardingPage() {
  return null
}
