import { Link } from '@tanstack/react-router'

import { Badge } from '@/components/reui/badge'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import type { DashboardInternItem } from '../functions/get-dashboard-overview'

function relativeTime(iso: string | null): string {
  if (!iso) return '—'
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

export function InternCard({ intern }: { intern: DashboardInternItem }) {
  const initials = intern.name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()

  return (
    <Link
      to="/dashboard/interns/$id"
      params={{ id: intern.id }}
      className={cn(
        'group flex flex-col gap-3 rounded-xl border border-white/8 bg-white/3 p-4 transition-colors hover:bg-white/5',
        intern.isStuck && 'border-red-500/20',
      )}
    >
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-semibold text-white/70">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-white">{intern.name}</p>
          <p className="text-[11px] text-white/35">Week {intern.currentWeek}</p>
        </div>
        {intern.isStuck && (
          <Badge size="sm" variant="warning-light" radius="full" className="shrink-0">
            Stuck
          </Badge>
        )}
        {intern.latestMood && (
          <span className="text-base leading-none">{intern.latestMood}</span>
        )}
      </div>

      {/* Skill */}
      {intern.currentSkillName && (
        <p className="truncate text-[11px] text-white/40">{intern.currentSkillName}</p>
      )}

      {/* Progress bar */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-white/30">Progress</span>
          <span className="text-[10px] tabular-nums text-white/40">{intern.overallProgress}%</span>
        </div>
        <Progress value={intern.overallProgress} className="h-1" />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <span className="text-[11px] tabular-nums text-white/40">
          {intern.totalPoints.toLocaleString()} pts
        </span>
        <span className="text-[11px] text-white/30">{relativeTime(intern.lastActiveAt)}</span>
      </div>
    </Link>
  )
}
