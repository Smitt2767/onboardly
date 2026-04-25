import { Calendar, CheckCircle2, ChevronDown } from 'lucide-react'

import { cn } from '@/lib/utils'
import type { CurriculumSkill, DailyBreakdown } from '../types/curriculum'

const DAY_ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const
type WeekDay = (typeof DAY_ORDER)[number]

type DayEntry = {
  skillName: string
  task: string
  durationMinutes: number
}

function getTodayWeekday(): string {
  return new Date().toLocaleDateString('en-US', { weekday: 'long' })
}

function isDayPast(day: WeekDay, weekNumber: number, activeWeek: number): boolean {
  if (weekNumber < activeWeek) return true
  if (weekNumber > activeWeek) return false
  const todayIdx = DAY_ORDER.indexOf(getTodayWeekday() as WeekDay)
  const dayIdx = DAY_ORDER.indexOf(day)
  return todayIdx >= 0 && dayIdx < todayIdx
}

function isToday(day: WeekDay, weekNumber: number, activeWeek: number): boolean {
  return weekNumber === activeWeek && getTodayWeekday() === day
}

interface DailyPlanAccordionProps {
  skills: CurriculumSkill[]
  weekNumber: number
  activeWeekNumber: number
  isOpen: boolean
  onToggle: () => void
}

export function DailyPlanAccordion({
  skills,
  weekNumber,
  activeWeekNumber,
  isOpen,
  onToggle,
}: DailyPlanAccordionProps) {
  const dayMap = new Map<WeekDay, DayEntry[]>()
  for (const skill of skills) {
    for (const bd of skill.dailyBreakdown as DailyBreakdown[]) {
      const day = bd.day as WeekDay
      if (!dayMap.has(day)) dayMap.set(day, [])
      dayMap.get(day)!.push({
        skillName: skill.skillName,
        task: bd.task,
        durationMinutes: bd.durationMinutes,
      })
    }
  }
  const sortedDays = DAY_ORDER.filter((d) => dayMap.has(d))

  if (sortedDays.length === 0) return null

  return (
    <div className="mt-3 overflow-hidden rounded-lg border border-border/50 bg-muted/20">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center justify-between rounded-lg px-4 py-2.5 text-left transition-colors hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        aria-expanded={isOpen}
        aria-label="Toggle daily plan"
      >
        <div className="flex items-center gap-2">
          <Calendar className="size-3.5 text-muted-foreground/60" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Daily Plan
          </span>
        </div>
        <ChevronDown
          className={cn(
            'size-3.5 text-muted-foreground/50 transition-transform duration-300 ease-out',
            isOpen && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>

      {/* CSS grid accordion — pure CSS, zero JS */}
      <div
        className={cn(
          'grid transition-[grid-template-rows] duration-[320ms] ease-[cubic-bezier(0.4,0,0.2,1)]',
          isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <div className="overflow-hidden">
          <div className="space-y-1 px-4 pb-3 pt-1">
            {sortedDays.map((day) => {
              const entries = dayMap.get(day)!
              const past = isDayPast(day, weekNumber, activeWeekNumber)
              const today = isToday(day, weekNumber, activeWeekNumber)

              return (
                <div
                  key={day}
                  className={cn(
                    'rounded-lg px-3 py-2 text-xs transition-colors',
                    today && 'border border-primary/20 bg-primary/5',
                    !today && !past && 'hover:bg-accent/30',
                    past && 'opacity-50',
                  )}
                >
                  <div className="mb-1 flex items-center gap-1.5">
                    {past && (
                      <CheckCircle2
                        className="size-3 shrink-0 text-emerald-500"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={cn(
                        'font-semibold',
                        today ? 'text-primary' : 'text-foreground/75',
                      )}
                    >
                      {day}
                    </span>
                    {today && (
                      <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                        Today
                      </span>
                    )}
                  </div>
                  <div className="space-y-0.5">
                    {entries.map((entry, i) => (
                      <p key={i} className="leading-relaxed text-muted-foreground">
                        <span className="font-medium text-foreground/80">{entry.skillName}:</span>{' '}
                        {entry.task}{' '}
                        <span className="text-muted-foreground/50">
                          ({Math.round((entry.durationMinutes / 60) * 10) / 10}h)
                        </span>
                      </p>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
