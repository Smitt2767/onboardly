import { createFileRoute } from '@tanstack/react-router'

import { DashboardPage } from '@/features/dashboard/components/dashboard-page'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(tl)/dashboard/')({
  head: () => ({
    ...seo({ title: 'Dashboard', noIndex: true }),
  }),
  component: DashboardPage,
})
