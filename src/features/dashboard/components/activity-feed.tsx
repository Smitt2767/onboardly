import { BookOpen, CheckCircle2, FileText, UserPlus } from 'lucide-react'
import type { ActivityEvent } from '../functions/get-dashboard-overview'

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

const EVENT_CONFIG = {
  quiz_completed: {
    icon: CheckCircle2,
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    label: (internName: string, skillName: string | null) =>
      skillName ? `${internName} passed quiz on ${skillName}` : `${internName} passed a quiz`,
  },
  submission_received: {
    icon: FileText,
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    label: (internName: string, skillName: string | null) =>
      skillName
        ? `${internName} submitted ${skillName}`
        : `${internName} submitted a task`,
  },
  lesson_generated: {
    icon: BookOpen,
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
    label: (internName: string, skillName: string | null) =>
      skillName
        ? `Lesson generated for ${internName} — ${skillName}`
        : `Lesson generated for ${internName}`,
  },
  intern_joined: {
    icon: UserPlus,
    color: 'text-yellow-400',
    bg: 'bg-yellow-500/10',
    label: (internName: string) => `${internName} joined the cohort`,
  },
} as const

function ActivityItem({ event }: { event: ActivityEvent }) {
  const cfg = EVENT_CONFIG[event.type]
  const Icon = cfg.icon

  return (
    <div className="flex items-start gap-3">
      <div className={`flex size-7 shrink-0 items-center justify-center rounded-full ${cfg.bg}`}>
        <Icon className={`size-3.5 ${cfg.color}`} />
      </div>
      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-xs text-white/60 leading-snug">
          {cfg.label(event.internName, event.skillName)}
        </p>
        <p className="mt-0.5 text-[10px] text-white/25">{relativeTime(event.timestamp)}</p>
      </div>
    </div>
  )
}

export function ActivityFeed({ events }: { events: ActivityEvent[] }) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/3 p-4">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/30">
        Recent Activity
      </p>
      {events.length === 0 ? (
        <p className="text-xs text-white/30">
          Activity will appear here once interns start their learning.
        </p>
      ) : (
        <div className="space-y-3">
          {events.map((event, i) => (
            <ActivityItem key={i} event={event} />
          ))}
        </div>
      )}
    </div>
  )
}
