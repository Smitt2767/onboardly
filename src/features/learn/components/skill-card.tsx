import { Link } from '@tanstack/react-router'
import { ArrowRight, CheckCircle2, Circle, Clock, Loader2, XCircle } from 'lucide-react'

import { cn } from '@/lib/utils'
import type { CurriculumSkill, EffectiveSkillStatus } from '../types/curriculum'

const COMPLETION_TYPE_STYLES: Record<string, string> = {
  quiz: 'bg-blue-500/10 text-blue-700 dark:text-blue-400',
  code: 'bg-violet-500/10 text-violet-700 dark:text-violet-400',
  written: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
  demo: 'bg-orange-500/10 text-orange-700 dark:text-orange-400',
  'self-mark': 'bg-slate-500/10 text-slate-600 dark:text-slate-400',
}

const STATUS_CONFIG: Record<
  EffectiveSkillStatus,
  { icon: React.ReactNode; label: string; labelClass: string }
> = {
  not_generated: {
    icon: <Circle className="size-4 shrink-0 text-muted-foreground/30" />,
    label: 'Not started',
    labelClass: 'text-muted-foreground/60',
  },
  generating: {
    icon: <Loader2 className="size-4 shrink-0 animate-spin text-primary" />,
    label: 'Generating…',
    labelClass: 'text-primary',
  },
  ready: {
    icon: <Circle className="size-4 shrink-0 text-primary" strokeWidth={2.5} />,
    label: 'Lesson ready',
    labelClass: 'text-primary',
  },
  failed: {
    icon: <XCircle className="size-4 shrink-0 text-destructive" />,
    label: 'Failed',
    labelClass: 'text-destructive',
  },
  in_progress: {
    icon: <Clock className="size-4 shrink-0 text-blue-500" />,
    label: 'In progress',
    labelClass: 'text-blue-600 dark:text-blue-400',
  },
  pending_review: {
    icon: <Clock className="size-4 shrink-0 animate-pulse text-amber-500" />,
    label: 'Awaiting review',
    labelClass: 'text-amber-600 dark:text-amber-400',
  },
  completed: {
    icon: <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />,
    label: 'Completed',
    labelClass: 'text-emerald-600 dark:text-emerald-400',
  },
}

interface SkillCardProps {
  skill: CurriculumSkill
  status: EffectiveSkillStatus
}

export function SkillCard({ skill, status }: SkillCardProps) {
  const { icon, label, labelClass } = STATUS_CONFIG[status]
  const completionKey = skill.completionType.toLowerCase()
  const completionStyle = COMPLETION_TYPE_STYLES[completionKey] ?? 'bg-slate-500/10 text-slate-600 dark:text-slate-400'

  return (
    <Link
      to="/learn/skills/$id"
      params={{ id: skill.skillId }}
      className={cn(
        'skill-card-item group flex items-start gap-3.5 rounded-xl border border-border/60 bg-card p-4 transition-all duration-200',
        'hover:border-border hover:bg-accent/20 hover:shadow-sm',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2',
        status === 'completed' && 'opacity-60',
      )}
    >
      <div className="mt-0.5 shrink-0">{icon}</div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p
              className={cn(
                'text-sm font-semibold leading-snug',
                status === 'completed'
                  ? 'text-muted-foreground line-through decoration-muted-foreground/40'
                  : 'text-foreground',
              )}
            >
              {skill.skillName}
            </p>
            {skill.personalizedNote && (
              <p className="mt-0.5 line-clamp-2 text-xs italic leading-relaxed text-muted-foreground">
                {skill.personalizedNote}
              </p>
            )}
          </div>
          <ArrowRight className="mt-0.5 size-4 shrink-0 text-muted-foreground/25 transition-all duration-150 group-hover:translate-x-0.5 group-hover:text-muted-foreground/60" />
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className={cn('text-xs font-medium', labelClass)}>{label}</span>

          <span className="text-muted-foreground/30" aria-hidden="true">·</span>

          <span
            className={cn(
              'inline-flex h-4 items-center rounded-full px-1.5 text-[10px] font-semibold',
              skill.priority === 'core'
                ? 'bg-primary/10 text-primary'
                : 'border border-border/60 text-muted-foreground',
            )}
          >
            {skill.priority === 'core' ? 'Core' : 'Supplementary'}
          </span>

          <span className={cn('inline-flex h-4 items-center rounded-full px-1.5 text-[10px] font-semibold capitalize', completionStyle)}>
            {skill.completionType}
          </span>

          <span className="text-[10px] font-medium text-muted-foreground/50">
            {skill.adjustedHours}h
          </span>
        </div>
      </div>
    </Link>
  )
}
