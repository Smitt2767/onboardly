import { createFileRoute } from '@tanstack/react-router'

import { IntakePage } from '@/features/dashboard/components/intake-page'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(tl)/dashboard/intake/')({
  head: () => ({
    ...seo({ title: 'Intake Form', noIndex: true }),
  }),
  component: IntakePage,
})
