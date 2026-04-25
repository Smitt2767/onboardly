import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { AlertCircle, BookOpen, RefreshCw } from 'lucide-react'
import { useCallback, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getCurriculumFn } from '@/features/curriculum/functions/get-curriculum'
import { getLessonStatusFn } from '@/features/learning/functions/get-lesson-status'
import { getQuizStatusesFn } from '@/features/learning/functions/get-quiz-statuses'

import { DeferredSkillsCard } from './deferred-skills-card'
import { WeekAccordion } from './week-accordion'
import type { CurriculumOutline, EffectiveSkillStatus } from '../types/curriculum'

function getActiveWeekNumber(generatedAt: string, totalWeeks: number): number {
  const start = new Date(generatedAt)
  const now = new Date()
  const diffDays = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  const weekNum = Math.floor(diffDays / 7) + 1
  return Math.max(1, Math.min(weekNum, totalWeeks))
}

function buildStatusMaps(
  lessonStatuses: { skillId: string; lessonStatus: string }[],
  quizStatuses: { skillId: string; quizStatus: string | null; status: string }[],
): Map<string, EffectiveSkillStatus> {
  const map = new Map<string, EffectiveSkillStatus>()

  for (const entry of lessonStatuses) {
    map.set(entry.skillId, entry.lessonStatus as EffectiveSkillStatus)
  }

  for (const entry of quizStatuses) {
    const s = entry.status
    if (s === 'completed' || s === 'pending_review' || s === 'in_progress') {
      map.set(entry.skillId, s as EffectiveSkillStatus)
    }
  }

  return map
}

function PathSkeleton() {
  return (
    <div className="space-y-4">
      <div className="mb-6 space-y-2">
        <Skeleton className="h-7 w-56" />
        <Skeleton className="h-4 w-80" />
      </div>
      {[1, 2, 3].map((i) => (
        <div key={i} className="rounded-2xl border border-border/60 bg-card p-5">
          <div className="flex items-start gap-4">
            <Skeleton className="size-10 rounded-xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-64" />
            </div>
          </div>
          {i === 1 && (
            <div className="mt-4 space-y-2">
              {[1, 2, 3].map((j) => (
                <Skeleton key={j} className="h-[72px] w-full rounded-xl" />
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export function LearnPathPage() {
  const {
    data: curriculumRes,
    isLoading: curriculumLoading,
    isError: curriculumError,
    refetch: refetchCurriculum,
  } = useQuery({
    queryKey: ['curriculum'],
    queryFn: () => getCurriculumFn(),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
  })

  const { data: lessonStatusRes, isLoading: lessonLoading } = useQuery({
    queryKey: ['lesson-statuses'],
    queryFn: () => getLessonStatusFn(),
    staleTime: 60 * 1000,
    refetchOnWindowFocus: true,
  })

  const { data: quizStatusRes, isLoading: quizLoading } = useQuery({
    queryKey: ['quiz-statuses'],
    queryFn: () => getQuizStatusesFn(),
    staleTime: 60 * 1000,
    refetchOnWindowFocus: true,
  })

  const isLoading = curriculumLoading || lessonLoading || quizLoading

  const curriculum = curriculumRes?.data?.curriculum ?? null
  const outline: CurriculumOutline | null = curriculum?.outlineJson
    ? (JSON.parse(curriculum.outlineJson) as CurriculumOutline)
    : null

  const lessonStatuses = lessonStatusRes?.data ?? []
  const quizStatuses = quizStatusRes?.data ?? []
  const skillStatusMap = buildStatusMaps(lessonStatuses, quizStatuses)

  const activeWeekNumber = outline
    ? getActiveWeekNumber(curriculum!.generatedAt, outline.weeks.length)
    : 1

  const [expandedWeeks, setExpandedWeeks] = useState<Set<number>>(
    () => new Set([activeWeekNumber]),
  )
  const [openDailyPlans, setOpenDailyPlans] = useState<Set<number>>(new Set())

  const toggleWeek = useCallback((weekNum: number) => {
    setExpandedWeeks((prev) => {
      const next = new Set(prev)
      if (next.has(weekNum)) next.delete(weekNum)
      else next.add(weekNum)
      return next
    })
  }, [])

  const toggleDailyPlan = useCallback((weekNum: number) => {
    setOpenDailyPlans((prev) => {
      const next = new Set(prev)
      if (next.has(weekNum)) next.delete(weekNum)
      else next.add(weekNum)
      return next
    })
  }, [])

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <PathSkeleton />
      </div>
    )
  }

  if (curriculumError) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4 px-4 py-16 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
          <AlertCircle className="size-6 text-destructive" aria-hidden="true" />
        </div>
        <div>
          <p className="font-semibold text-foreground">Something went wrong</p>
          <p className="mt-1 text-sm text-muted-foreground">
            We couldn&apos;t load your learning path.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetchCurriculum()}>
          <RefreshCw className="mr-2 size-3.5" aria-hidden="true" />
          Try again
        </Button>
      </div>
    )
  }

  if (!outline) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4 px-4 py-16 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-muted">
          <BookOpen className="size-6 text-muted-foreground" aria-hidden="true" />
        </div>
        <div>
          <p className="font-semibold text-foreground">Your learning path isn&apos;t ready yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Your curriculum is still being generated.
          </p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link to="/onboarding/pending">Go back</Link>
        </Button>
      </div>
    )
  }

  const totalHours = outline.totalAvailableHours
  const days = 5
  const hoursPerDay = totalHours / (outline.weeks.length * days)

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      {/* Page header */}
      <div className="path-header mb-8">
        <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Your Personalized Learning Path
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {hoursPerDay.toFixed(0)}h/day · {days} days/week · {outline.weeks.length} weeks ·{' '}
          {totalHours}h total
          {outline.pacingNote && (
            <span className="ml-2 text-muted-foreground/70">— {outline.pacingNote}</span>
          )}
        </p>
      </div>

      {/* Week sections */}
      <div className="space-y-4">
        {outline.weeks.map((week) => (
          <WeekAccordion
            key={week.weekNumber}
            week={week}
            skillStatusMap={skillStatusMap}
            isExpanded={expandedWeeks.has(week.weekNumber)}
            onToggle={() => toggleWeek(week.weekNumber)}
            activeWeekNumber={activeWeekNumber}
            isDailyOpen={openDailyPlans.has(week.weekNumber)}
            onDailyToggle={() => toggleDailyPlan(week.weekNumber)}
            isActive={week.weekNumber === activeWeekNumber}
          />
        ))}
      </div>

      {/* Deferred skills */}
      {outline.deferredSkills.length > 0 && (
        <div className="mt-6">
          <DeferredSkillsCard skills={outline.deferredSkills} />
        </div>
      )}
    </div>
  )
}
