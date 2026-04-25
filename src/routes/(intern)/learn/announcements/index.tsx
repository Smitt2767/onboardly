import { createFileRoute } from '@tanstack/react-router'

import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(intern)/learn/announcements/')({
  head: () => ({
    ...seo({ title: 'Announcements', noIndex: true }),
  }),
  component: AnnouncementsPage,
})

function AnnouncementsPage() {
  return null
}
