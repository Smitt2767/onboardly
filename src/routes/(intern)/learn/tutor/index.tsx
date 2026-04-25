import { createFileRoute } from '@tanstack/react-router'

import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(intern)/learn/tutor/')({
  head: () => ({
    ...seo({ title: 'AI Tutor', noIndex: true }),
  }),
  component: TutorPage,
})

function TutorPage() {
  return null
}
