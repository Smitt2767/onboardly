import { Link } from '@tanstack/react-router'

import { cn } from '@/lib/utils'
import type { InternDashboardData } from '@/features/learning/functions/get-intern-dashboard'

type WeeklyProgress = NonNullable<InternDashboardData['weeklyProgress']>

const STATUS_ICONS: Record<string, string> = {
  not_started: '⬜',
  lesson_generating: '✨',
  not_generated: '⬜',
  generating: '✨',
  ready: '📖',
  lesson_ready: '📖',
  in_progress: '🔵',
  pending_review: '⏳',
  completed: '✅',
  failed: '❌',
}

function getStatusIcon(status: string): string {
  return STATUS_ICONS[status] ?? '⬜'
}

interface WeeklyProgressCardProps {
  weeklyProgress: WeeklyProgress | null
}

export function WeeklyProgressCard({ weeklyProgress }: WeeklyProgressCardProps) {
  if (!weeklyProgress) {
    return (
      <div className="border-border/60 bg-card rounded-2xl border p-6">
        <p className="text-muted-foreground text-sm">
          Your learning plan is loading. Check back shortly.
        </p>
      </div>
    )
  }

  const { weekNumber, theme, weeklyGoal, encouragement, coreSkillsInWeek, coreSkillsCompleted, skills } =
    weeklyProgress
  const pct = coreSkillsInWeek > 0 ? (coreSkillsCompleted / coreSkillsInWeek) * 100 : 0

  return (
    <div className="border-border/60 bg-card rounded-2xl border p-6">
      <p className="text-muted-foreground mb-0.5 text-xs font-semibold tracking-widest uppercase">
        Week {weekNumber}
      </p>
      <h2 className="text-foreground mb-1 text-base font-bold">{theme}</h2>
      <p className="text-muted-foreground mb-4 text-sm">{weeklyGoal}</p>

      {/* Progress bar */}
      <div className="mb-1 flex items-center justify-between">
        <span className="text-muted-foreground text-xs">Core skills</span>
        <span className="text-muted-foreground text-xs">
          {coreSkillsCompleted} / {coreSkillsInWeek} complete
        </span>
      </div>
      <div className="bg-muted mb-4 h-2 w-full overflow-hidden rounded-full">
        <div
          className="bg-primary h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Encouragement */}
      {encouragement && (
        <blockquote className="border-primary/40 bg-primary/5 mb-4 rounded-lg border-l-2 p-3">
          <p className="text-muted-foreground line-clamp-2 text-xs italic">{encouragement}</p>
        </blockquote>
      )}

      {/* Skills list */}
      <div className="space-y-2">
        {skills.map((s) => (
          <div key={s.skillId} className="flex items-center gap-2.5">
            <span className="shrink-0 text-sm">{getStatusIcon(s.status)}</span>
            <Link
              to="/learn/skills/$id"
              params={{ id: s.skillId }}
              className="text-foreground hover:text-primary min-w-0 flex-1 truncate text-sm transition-colors"
            >
              {s.skillName}
            </Link>
            <div className="flex shrink-0 items-center gap-1.5">
              {s.priority === 'core' && (
                <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                  Core
                </span>
              )}
              <span className="text-muted-foreground/60 text-[10px] capitalize">{s.completionType}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
