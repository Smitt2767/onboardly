import { createFileRoute } from '@tanstack/react-router'

import { InternDashboardPage } from '@/features/learn/components/intern-dashboard-page'
import { protectRoute } from '@/lib/auth/auth-helpers'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(intern)/learn/')({
  beforeLoad: () => protectRoute({ data: { allowedRoles: ['intern'] } }),
  head: () => ({
    ...seo({ title: 'Dashboard', noIndex: true }),
  }),
  component: InternDashboardPage,
})
