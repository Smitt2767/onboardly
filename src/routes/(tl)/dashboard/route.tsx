import { createFileRoute, redirect } from '@tanstack/react-router'

import { DashboardLayout } from '@/features/dashboard/components/dashboard-layout'
import { protectRoute } from '@/lib/auth/auth-helpers'

export const Route = createFileRoute('/(tl)/dashboard')({
  beforeLoad: async () => {
    const { session } = await protectRoute({ data: { allowedRoles: ['team_lead'] } })
    if (!session.session.activeDepartmentId) {
      throw redirect({ to: '/setup' })
    }
    return { session, user: session.user }
  },
  component: DashboardLayout,
})
