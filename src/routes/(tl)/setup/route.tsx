import { createFileRoute } from '@tanstack/react-router'

import { SetupLayout } from '@/features/setup/components/setup-layout'
import { protectRoute } from '@/lib/auth/auth-helpers'

export const Route = createFileRoute('/(tl)/setup')({
  beforeLoad: () => protectRoute({ data: { allowedRoles: ['team_lead'] } }),
  component: SetupLayout,
})
