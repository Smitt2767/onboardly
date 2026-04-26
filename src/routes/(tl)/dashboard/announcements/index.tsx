import { createFileRoute } from '@tanstack/react-router'

import { AnnouncementsPage } from '@/features/dashboard/components/announcements-page'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(tl)/dashboard/announcements/')({
  head: () => ({
    ...seo({ title: 'Announcements', noIndex: true }),
  }),
  component: AnnouncementsPage,
})
