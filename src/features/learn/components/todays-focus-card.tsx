import { Link } from '@tanstack/react-router'

import { Button } from '@/components/ui/button'
import type { InternDashboardData } from '@/features/learning/functions/get-intern-dashboard'

type TodaysFocus = InternDashboardData['todaysFocus']

function formatTodayHeader(timezone: string): string {
  const now = new Date()
  const weekday = new Intl.DateTimeFormat('en-US', { timeZone: timezone, weekday: 'long' }).format(now)
  const month = new Intl.DateTimeFormat('en-US', { timeZone: timezone, month: 'long' }).format(now)
  const day = new Intl.DateTimeFormat('en-US', { timeZone: timezone, day: 'numeric' }).format(now)
  return `Today — ${weekday}, ${month} ${day}`
}

interface TodaysFocusCardProps {
  todaysFocus: TodaysFocus
  internTimezone: string
}

export function TodaysFocusCard({ todaysFocus, internTimezone }: TodaysFocusCardProps) {
  const todayHeader = formatTodayHeader(internTimezone)

  // Weekend
  if (!todaysFocus || todaysFocus.isToday === 'weekend') {
    return (
      <div className="border-border/60 bg-card rounded-2xl border p-6">
        <p className="text-muted-foreground text-sm font-medium">{todayHeader}</p>
        <p className="text-foreground mt-2 text-base font-semibold">
          It's the weekend — no learning scheduled.
        </p>
        <p className="text-muted-foreground mt-1 text-sm">Enjoy your time off. See you Monday. 🌿</p>
      </div>
    )
  }

  // No skill today (ahead of schedule)
  if (todaysFocus.isToday === 'no_skill_today') {
    return (
      <div className="border-border/60 bg-card rounded-2xl border p-6">
        <p className="text-muted-foreground text-sm font-medium">{todayHeader}</p>
        <p className="text-foreground mt-2 text-base font-semibold">
          You're ahead of schedule! Today's task is already done.
        </p>
        <p className="text-muted-foreground mt-1 text-sm">
          Come back tomorrow or jump to the next skill.
        </p>
        {todaysFocus.skillId && (
          <Button asChild variant="outline" size="sm" className="mt-4">
            <Link to="/learn/skills/$id" params={{ id: todaysFocus.skillId }}>
              Jump to next skill →
            </Link>
          </Button>
        )}
      </div>
    )
  }

  const { skillId, skillName, weekNumber, completionType, estimatedHours, lessonStatus, overallSkillStatus } =
    todaysFocus

  const hoursLabel =
    estimatedHours >= 1
      ? `~${Math.round(estimatedHours)} hour${Math.round(estimatedHours) !== 1 ? 's' : ''} planned today`
      : `~${Math.round(estimatedHours * 60)} minutes planned today`

  // Already completed
  if (overallSkillStatus === 'completed') {
    return (
      <div className="border-border/60 bg-card rounded-2xl border p-6">
        <p className="text-muted-foreground text-sm font-medium">{todayHeader}</p>
        <p className="text-foreground mt-2 text-base font-semibold">You're done for today ✓</p>
        <p className="text-muted-foreground mt-1 text-sm">Great work! Come back tomorrow.</p>
      </div>
    )
  }

  // Lesson generating
  if (lessonStatus === 'generating') {
    return (
      <div className="border-border/60 bg-card rounded-2xl border p-6">
        <p className="text-muted-foreground text-sm font-medium">{todayHeader}</p>
        <div className="mt-3 flex items-start gap-3">
          <span className="text-xl">📚</span>
          <div className="min-w-0 flex-1">
            <p className="text-foreground font-semibold">{skillName}</p>
            <p className="text-muted-foreground mt-0.5 text-sm">
              Week {weekNumber} · {completionType}
            </p>
          </div>
        </div>
        <p className="text-muted-foreground mt-3 text-sm">Generating your lesson... ⚙️</p>
        <Button asChild variant="outline" size="sm" className="mt-4">
          <Link to="/learn/skills/$id" params={{ id: skillId }}>
            Continue to skill →
          </Link>
        </Button>
      </div>
    )
  }

  // Not yet generated
  if (lessonStatus === 'not_generated' || lessonStatus === 'failed') {
    return (
      <div className="border-border/60 bg-card rounded-2xl border p-6">
        <p className="text-muted-foreground text-sm font-medium">{todayHeader}</p>
        <div className="mt-3 flex items-start gap-3">
          <span className="text-xl">📚</span>
          <div className="min-w-0 flex-1">
            <p className="text-foreground font-semibold">{skillName}</p>
            <p className="text-muted-foreground mt-0.5 text-sm">
              Week {weekNumber} · {completionType} · {hoursLabel}
            </p>
          </div>
        </div>
        <p className="text-muted-foreground mt-3 text-sm">No lesson generated yet.</p>
        <Button asChild size="sm" className="mt-4">
          <Link to="/learn/skills/$id" params={{ id: skillId }}>
            Generate Today's Content →
          </Link>
        </Button>
      </div>
    )
  }

  // Lesson ready or in progress
  const ctaLabel = overallSkillStatus === 'in_progress' ? 'Continue Learning →' : 'Start Learning →'

  return (
    <div className="border-border/60 bg-card rounded-2xl border p-6">
      <p className="text-muted-foreground text-sm font-medium">{todayHeader}</p>
      <div className="mt-3 flex items-start gap-3">
        <span className="text-xl">📚</span>
        <div className="min-w-0 flex-1">
          <p className="text-foreground font-semibold">{skillName}</p>
          <p className="text-muted-foreground mt-0.5 text-sm">
            Lesson ready to read · {hoursLabel}
          </p>
        </div>
      </div>
      <Button asChild size="sm" className="mt-4">
        <Link to="/learn/skills/$id" params={{ id: skillId }}>
          {ctaLabel}
        </Link>
      </Button>
    </div>
  )
}
