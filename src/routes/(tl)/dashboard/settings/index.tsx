import { createFileRoute } from '@tanstack/react-router'

import { SettingsPage } from '@/features/dashboard/components/settings-page'
import { seo } from '@/lib/utils/seo'
import { z } from 'zod'

const tabSchema = z.enum(['department', 'ai', 'cohort', 'danger']).catch('department')

export const Route = createFileRoute('/(tl)/dashboard/settings/')({
  validateSearch: (search) => ({
    tab: tabSchema.parse(search.tab),
  }),
  head: () => ({
    ...seo({ title: 'Settings', noIndex: true }),
  }),
  component: SettingsRouteComponent,
})

function SettingsRouteComponent() {
  const { tab } = Route.useSearch()
  const navigate = Route.useNavigate()

  return (
    <SettingsPage
      initialTab={tab}
      onTabChange={(t) => navigate({ search: { tab: t } })}
    />
  )
}
