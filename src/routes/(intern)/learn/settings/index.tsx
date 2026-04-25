import { createFileRoute } from '@tanstack/react-router'

import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(intern)/learn/settings/')({
  head: () => ({
    ...seo({ title: 'Settings', noIndex: true }),
  }),
  component: LearnSettingsPage,
})

function LearnSettingsPage() {
  return null
}
