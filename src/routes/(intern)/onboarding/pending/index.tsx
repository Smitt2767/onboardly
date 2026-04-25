import { createFileRoute, redirect } from '@tanstack/react-router'

import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(intern)/onboarding/pending/')({
  beforeLoad: async ({ context }) => {
    if (context.session.session.activeDepartmentId) {
      throw redirect({ to: '/learn' })
    }
    return { session: context.session, user: context.session.user }
  },
  head: () => ({
    ...seo({ title: 'Generating Your Curriculum', noIndex: true }),
  }),
  component: OnboardingPendingPage,
})

function OnboardingPendingPage() {
  return null
}
