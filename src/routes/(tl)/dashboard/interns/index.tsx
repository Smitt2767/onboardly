import { createFileRoute } from '@tanstack/react-router'

import { InternsPage } from '@/features/dashboard/components/interns-page'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(tl)/dashboard/interns/')({
  head: () => ({
    ...seo({ title: 'Interns', noIndex: true }),
  }),
  component: InternsPage,
})
