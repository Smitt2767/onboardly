import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/(tl)/dashboard/announcements/')({
  component: AnnouncementsPage,
})

function AnnouncementsPage() {
  return (
    <div className="p-6">
      <p className="text-muted-foreground text-sm">Announcements — coming soon.</p>
    </div>
  )
}
