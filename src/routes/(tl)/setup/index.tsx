import { createFileRoute } from '@tanstack/react-router'

import { protectRoute } from '@/lib/auth/auth-helpers'

export const Route = createFileRoute('/(tl)/setup/')({
  beforeLoad: () => protectRoute(),
  component: SetupPage,
})

function SetupPage() {
  return null
}
