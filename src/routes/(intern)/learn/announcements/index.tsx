import { createFileRoute } from '@tanstack/react-router'

import { InternAnnouncementsPage } from '@/features/learn/components/intern-announcements-page'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(intern)/learn/announcements/')({
  head: () => ({
    ...seo({ title: 'Announcements', noIndex: true }),
  }),
  component: InternAnnouncementsPage,
})
