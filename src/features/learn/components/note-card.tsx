import { ArrowRight, Eye } from 'lucide-react'
import { Link } from '@tanstack/react-router'

import { cn } from '@/lib/utils'
import type { NoteItem } from '@/features/learning/functions/get-all-notes'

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

interface NoteCardProps {
  note: NoteItem
}

export function NoteCard({ note }: NoteCardProps) {
  const isClickable = !!note.skillId

  const inner = (
    <div
      className={cn(
        'group rounded-xl border border-border/60 bg-card p-4 transition-all duration-200',
        isClickable && 'hover:border-border hover:bg-accent/20 hover:shadow-sm',
      )}
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <p className="text-sm font-semibold text-foreground leading-snug truncate">
                {note.skillName ?? 'Unsorted'}
              </p>
              {note.weekNumber != null && (
                <span className="inline-flex shrink-0 items-center rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                  Week {note.weekNumber}
                </span>
              )}
            </div>
            {isClickable && (
              <ArrowRight
                className="size-4 shrink-0 text-muted-foreground/25 transition-all duration-150 group-hover:translate-x-0.5 group-hover:text-muted-foreground/60"
                strokeWidth={2}
              />
            )}
          </div>

          <p className="mt-2 text-sm leading-relaxed text-muted-foreground line-clamp-3">
            {note.content}
          </p>

          <div className="mt-3 flex items-center gap-2">
            <p className="text-xs text-muted-foreground/50">
              Edited {relativeTime(note.updatedAt)}
            </p>
            {note.isShared && (
              <>
                <span className="text-muted-foreground/30" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground/40">
                  <Eye className="size-3" strokeWidth={1.5} />
                  Shared
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )

  if (!isClickable) return inner

  return (
    <Link to="/learn/skills/$id" params={{ id: note.skillId! }}>
      {inner}
    </Link>
  )
}
