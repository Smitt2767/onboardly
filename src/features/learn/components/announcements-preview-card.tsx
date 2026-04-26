import { PinIcon } from 'lucide-react'
import { Link } from '@tanstack/react-router'

import { cn } from '@/lib/utils'
import type { InternDashboardData } from '@/features/learning/functions/get-intern-dashboard'

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days}d ago`
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(new Date(iso))
}

interface AnnouncementsPreviewCardProps {
  announcements: InternDashboardData['announcementsPreview']
}

export function AnnouncementsPreviewCard({ announcements }: AnnouncementsPreviewCardProps) {
  if (announcements.length === 0) return null

  return (
    <div className="border-border/60 bg-card rounded-2xl border p-5">
      <p className="text-muted-foreground mb-3 text-xs font-semibold tracking-widest uppercase">
        Announcements
      </p>

      <div className="space-y-3">
        {announcements.map((a) => (
          <div key={a.id} className="flex items-start gap-2">
            {a.isPinned && (
              <PinIcon className="text-primary mt-0.5 size-3.5 shrink-0" strokeWidth={2} />
            )}
            <div className={cn('min-w-0 flex-1', !a.isPinned && 'pl-5')}>
              <div className="flex items-center gap-2">
                <p className="text-foreground truncate text-sm font-medium">{a.title}</p>
                {!a.isRead && (
                  <span className="shrink-0 rounded-full bg-blue-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                    NEW
                  </span>
                )}
              </div>
              <p className="text-muted-foreground/60 mt-0.5 text-xs">{relativeTime(a.postedAt)}</p>
            </div>
          </div>
        ))}
      </div>

      <Link
        to="/learn/announcements"
        className="text-primary hover:text-primary/80 mt-4 block text-xs font-medium transition-colors"
      >
        View all announcements →
      </Link>
    </div>
  )
}
