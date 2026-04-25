import { createFileRoute } from '@tanstack/react-router'

import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(intern)/onboarding/')({
  beforeLoad: async ({ context }) => {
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
