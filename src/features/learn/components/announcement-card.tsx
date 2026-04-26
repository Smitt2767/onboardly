import { PinIcon } from 'lucide-react'

import { cn } from '@/lib/utils'
import type { InternAnnouncementItem } from '@/features/learning/functions/get-intern-announcements'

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

interface AnnouncementCardProps {
  announcement: InternAnnouncementItem
}

export function AnnouncementCard({ announcement }: AnnouncementCardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border p-5 transition-colors duration-200',
        announcement.isPinned
          ? 'border-primary/30 bg-primary/5'
          : 'border-border/60 bg-card',
      )}
    >
      <div className="flex items-start gap-3">
        {announcement.isPinned && (
          <PinIcon className="mt-0.5 size-4 shrink-0 text-primary" strokeWidth={2} />
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-foreground leading-snug">
              {announcement.title}
            </p>
            {!announcement.isRead && (
              <span className="inline-flex items-center rounded-full bg-blue-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-blue-600 dark:text-blue-400 shrink-0">
                NEW
              </span>
            )}
          </div>

          <p className="mt-2 text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
            {announcement.message}
          </p>

          <p className="mt-3 text-xs text-muted-foreground/50">
            {relativeTime(announcement.postedAt)}
          </p>
        </div>
      </div>
    </div>
  )
}
