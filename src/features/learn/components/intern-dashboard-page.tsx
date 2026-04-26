import { AlertCircle } from 'lucide-react'

import { cn } from '@/lib/utils'
import { useInternDashboard } from '../hooks/use-intern-dashboard'
import { AnnouncementsPreviewCard } from './announcements-preview-card'
import { DailyCheckInOverlay } from './daily-check-in-overlay'
import { InternDashboardSkeleton } from './intern-dashboard-skeleton'
import { ScoreCard } from './score-card'
import { TodaysFocusCard } from './todays-focus-card'
import { WeeklyProgressCard } from './weekly-progress-card'

export function InternDashboardPage() {
  const { data, isLoading, isError } = useInternDashboard()

  if (isLoading) {
    return (
      <div className="p-6">
        <InternDashboardSkeleton />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="flex items-center gap-2 p-6 text-sm text-destructive">
        <AlertCircle className="size-4" />
        Failed to load dashboard. Please refresh.
      </div>
    )
  }

  const checkInPending = !data.checkIn.doneToday

  return (
    <div className="relative p-6">
      {/* Blurred dashboard behind check-in overlay */}
      <div className={cn(checkInPending && 'pointer-events-none select-none blur-sm')}>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Left column */}
          <div className="flex flex-col gap-5 lg:col-span-2">
            <TodaysFocusCard
              todaysFocus={data.todaysFocus}
              internTimezone={data.intern.timezone}
            />
            <WeeklyProgressCard weeklyProgress={data.weeklyProgress} />
          </div>

          {/* Right column */}
          <div className="flex flex-col gap-5">
            <AnnouncementsPreviewCard announcements={data.announcementsPreview} />
            <ScoreCard totalPoints={data.score.totalPoints} />
          </div>
        </div>
      </div>

      {/* Check-in overlay */}
      {checkInPending && (
        <DailyCheckInOverlay
          internName={data.intern.name}
          consecutiveSkips={data.checkIn.consecutiveSkips}
        />
      )}
    </div>
  )
}
