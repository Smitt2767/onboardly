import { Megaphone01Icon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { useEffect } from 'react'

import { useInternAnnouncements } from '../hooks/use-intern-announcements'
import { useMarkAllAnnouncementsRead } from '../hooks/use-mark-all-announcements-read'
import { AnnouncementCard } from './announcement-card'

export function InternAnnouncementsPage() {
  const { data: announcements, isLoading } = useInternAnnouncements()
  const markAllRead = useMarkAllAnnouncementsRead()

  useEffect(() => {
    markAllRead.mutate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const unreadCount = announcements?.filter((a) => !a.isRead).length ?? 0

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-8">
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-muted/40" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      <div className="mb-6 flex items-center gap-3">
        <h2 className="text-lg font-semibold text-foreground">Announcements</h2>
        {unreadCount > 0 && (
          <span className="inline-flex items-center rounded-full bg-blue-500/15 px-2 py-0.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
            {unreadCount} new
          </span>
        )}
      </div>

      {!announcements || announcements.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-20 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-muted/50">
            <HugeiconsIcon icon={Megaphone01Icon} strokeWidth={1.5} className="size-6 text-muted-foreground/50" />
          </div>
          <p className="text-sm font-medium text-muted-foreground">No announcements yet.</p>
          <p className="text-xs text-muted-foreground/60">Check back later for updates from your team.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {announcements.map((announcement) => (
            <AnnouncementCard key={announcement.id} announcement={announcement} />
          ))}
        </div>
      )}
    </div>
  )
}
