import { createFileRoute, Outlet } from '@tanstack/react-router'

import { protectRoute } from '@/lib/auth/auth-helpers'

export const Route = createFileRoute('/(intern)')({
  beforeLoad: () => protectRoute({ data: { allowedRoles: ['intern'] } }),
  component: () => <Outlet />,
})
