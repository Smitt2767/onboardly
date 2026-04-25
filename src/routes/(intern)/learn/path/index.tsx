import { createFileRoute } from '@tanstack/react-router'

import { LearnPathPage } from '@/features/learn/components/learn-path-page'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(intern)/learn/path/')({
  head: () => ({
    ...seo({ title: 'My Learning Path', noIndex: true }),
  }),
  component: LearnPathPage,
})
