import { createFileRoute } from '@tanstack/react-router'

import { KnowledgePage } from '@/features/dashboard/components/knowledge-page'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(tl)/dashboard/knowledge/')({
  head: () => ({
    ...seo({ title: 'Knowledge Base', noIndex: true }),
  }),
  component: KnowledgePage,
})
