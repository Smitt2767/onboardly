import { createFileRoute } from '@tanstack/react-router'

import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(intern)/learn/')({
  beforeLoad: async ({ context }) => {
    return { session: context.session, user: context.session.user }
  },
  head: () => ({
    ...seo({ title: 'Dashboard', noIndex: true }),
  }),
  component: LearnPage,
})

function LearnPage() {
  return null
}
