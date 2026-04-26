import { createFileRoute } from '@tanstack/react-router'

import { InternSettingsPage } from '@/features/learn/components/intern-settings-page'
import { protectRoute } from '@/lib/auth/auth-helpers'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(intern)/learn/settings/')({
  beforeLoad: () => protectRoute({ data: { allowedRoles: ['intern'] } }),
  head: () => ({
    ...seo({ title: 'Settings', noIndex: true }),
  }),
  component: InternSettingsPage,
})
