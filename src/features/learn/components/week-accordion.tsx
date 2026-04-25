import { ChevronDown, Quote } from 'lucide-react'

import { cn } from '@/lib/utils'
import { DailyPlanAccordion } from './daily-plan-accordion'
import { SkillCard } from './skill-card'
import type { CurriculumWeek, EffectiveSkillStatus } from '../types/curriculum'

const WEEK_PALETTES = [
  {
    border: 'border-l-violet-500',
    numBg: 'bg-violet-500/10',
    numText: 'text-violet-700 dark:text-violet-400',
    hoursBg: 'bg-violet-500/10 text-violet-700 dark:text-violet-400',
  },
  {
    border: 'border-l-blue-500',
    numBg: 'bg-blue-500/10',
    numText: 'text-blue-700 dark:text-blue-400',
    hoursBg: 'bg-blue-500/10 text-blue-700 dark:text-blue-400',
  },
  {
    border: 'border-l-amber-500',
    numBg: 'bg-amber-500/10',
    numText: 'text-amber-700 dark:text-amber-400',
    hoursBg: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
  },
  {
    border: 'border-l-rose-500',
    numBg: 'bg-rose-500/10',
    numText: 'text-rose-700 dark:text-rose-400',
    hoursBg: 'bg-rose-500/10 text-rose-700 dark:text-rose-400',
  },
  {
    border: 'border-l-emerald-500',
    numBg: 'bg-emerald-500/10',
    numText: 'text-emerald-700 dark:text-emerald-400',
    hoursBg: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  },
] as const

interface WeekAccordionProps {
  week: CurriculumWeek
  skillStatusMap: Map<string, EffectiveSkillStatus>
  isExpanded: boolean
  onToggle: () => void
  activeWeekNumber: number
  isDailyOpen: boolean
  onDailyToggle: () => void
  isActive: boolean
}

export function WeekAccordion({
  week,
  skillStatusMap,
  isExpanded,
  onToggle,
  activeWeekNumber,
  isDailyOpen,
  onDailyToggle,
  isActive,
}: WeekAccordionProps) {
  const palette = WEEK_PALETTES[(week.weekNumber - 1) % WEEK_PALETTES.length]

  const completedCount = week.skills.filter(
    (s) => skillStatusMap.get(s.skillId) === 'completed',
  ).length

  return (
    <div
      className={cn(
        'rounded-2xl border border-border/60 bg-card transition-shadow duration-200',
        isExpanded && 'shadow-sm',
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        className={cn(
          'flex w-full cursor-pointer items-start gap-4 rounded-2xl border-l-4 p-5 text-left transition-colors',
          'hover:bg-accent/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2',
          palette.border,
          isExpanded && 'rounded-b-none',
        )}
        aria-expanded={isExpanded}
      >
        <div
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold',
            palette.numBg,
            palette.numText,
          )}
          aria-label={`Week ${week.weekNumber}`}
        >
          W{week.weekNumber}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-bold text-foreground">{week.theme}</h2>
                {isActive && (
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                    Current
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">{week.weeklyGoal}</p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span
                className={cn(
                  'hidden rounded-full px-2.5 py-0.5 text-xs font-semibold sm:inline-flex',
                  palette.hoursBg,
                )}
              >
                {week.totalHoursThisWeek}h
              </span>
              {completedCount > 0 && (
                <span className="hidden rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 sm:inline-flex">
                  {completedCount}/{week.skills.length} done
                </span>
              )}
              <ChevronDown
                className={cn(
                  'size-4 shrink-0 text-muted-foreground/50 transition-transform duration-300 ease-out',
                  isExpanded && 'rotate-180',
                )}
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </button>

      {/* CSS grid accordion — pure CSS, zero JS height/visibility manipulation */}
      <div
        className={cn(
          'grid transition-[grid-template-rows] duration-[350ms] ease-[cubic-bezier(0.4,0,0.2,1)]',
          isExpanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <div className="overflow-hidden">
          <div className="px-5 pb-5 pt-1">
            {week.encouragement && (
              <div className="mb-4 flex items-start gap-2.5 rounded-xl bg-muted/40 px-4 py-3">
                <Quote
                  className="mt-0.5 size-3.5 shrink-0 text-muted-foreground/50"
                  aria-hidden="true"
                />
                <p className="text-xs italic leading-relaxed text-muted-foreground">
                  {week.encouragement}
                </p>
              </div>
            )}

            <div className="space-y-2">
              {week.skills.map((skill) => (
                <SkillCard
                  key={skill.skillId}
                  skill={skill}
                  status={skillStatusMap.get(skill.skillId) ?? 'not_generated'}
                />
              ))}
            </div>

            <DailyPlanAccordion
              skills={week.skills}
              weekNumber={week.weekNumber}
              activeWeekNumber={activeWeekNumber}
              isOpen={isDailyOpen}
              onToggle={onDailyToggle}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
