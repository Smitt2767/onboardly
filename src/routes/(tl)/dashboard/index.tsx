import { createFileRoute, redirect } from '@tanstack/react-router'

import { protectRoute } from '@/lib/auth/auth-helpers'

export const Route = createFileRoute('/(tl)/dashboard/')({
  beforeLoad: async () => {
    const { session } = await protectRoute()
    if (!session.session.activeDepartmentId) {
      throw redirect({ to: '/setup' })
    }
    return { session, user: session.user }
  },
  component: DashboardPage,
})

function DashboardPage() {
  return null
}
