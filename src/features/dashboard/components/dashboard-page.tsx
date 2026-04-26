import { useDashboardOverview } from '../hooks/use-dashboard-overview'
import { ActivityFeed } from './activity-feed'
import { AiUsageCard } from './ai-usage-card'
import { CohortOverviewCard } from './cohort-overview-card'
import { DashboardSkeleton } from './dashboard-skeleton'
import { InternGrid } from './intern-grid'
import { SetupWarningBanners } from './setup-warning-banners'
import { StuckInternAlerts } from './stuck-intern-alert'

export function DashboardPage() {
  const { data, isLoading } = useDashboardOverview()

  if (isLoading) return <DashboardSkeleton />

  const setupWarnings = data?.setupWarnings ?? []
  const stuckAlerts = data?.stuckAlerts ?? []
  const interns = data?.interns ?? []
  const recentActivity = data?.recentActivity ?? []
  const aiUsage = data?.aiUsage ?? { questionsToday: 0, mostAskedTopic: null }
  const inviteUrl = data?.inviteUrl ?? null

  return (
    <div className="space-y-4 p-6">
      <SetupWarningBanners warnings={setupWarnings} />
      <StuckInternAlerts alerts={stuckAlerts} />

      {data?.cohort && <CohortOverviewCard cohort={data.cohort} />}

      <div className="flex gap-4 items-start">
        <div className="min-w-0 flex-1">
          <InternGrid interns={interns} inviteUrl={inviteUrl} />
        </div>

        <div className="w-72 shrink-0 space-y-3">
          <ActivityFeed events={recentActivity} />
          <AiUsageCard aiUsage={aiUsage} />
        </div>
      </div>
    </div>
  )
}
