import { createFileRoute } from '@tanstack/react-router'

import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(intern)/learn/')({
  head: () => ({
    ...seo({ title: 'Dashboard', noIndex: true }),
  }),
  component: LearnPage,
})

function LearnPage() {
  return null
}
