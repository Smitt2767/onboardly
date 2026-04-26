import { Progress } from '@/components/ui/progress'

type CohortData = {
  id: string
  name: string
  startDate: string | null
  internCount: number
  avgProgress: number
  avgScore: number
  daysSinceStart: number
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="text-center">
      <p className="text-lg font-semibold text-white tabular-nums">{value}</p>
      <p className="text-[11px] text-white/35">{label}</p>
    </div>
  )
}

export function CohortOverviewCard({ cohort }: { cohort: CohortData }) {
  return (
    <div className="flex flex-wrap items-center gap-6 rounded-xl border border-white/8 bg-white/3 px-6 py-4">
      <div className="flex-1 min-w-0">
        <p className="truncate text-sm font-semibold text-white">{cohort.name}</p>
        {cohort.startDate && (
          <p className="text-[11px] text-white/35">
            Started{' '}
            {new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(
              new Date(cohort.startDate),
            )}
          </p>
        )}
      </div>

      <Stat label="Interns" value={cohort.internCount} />
      <Stat label="Day" value={cohort.daysSinceStart} />
      <Stat label="Avg Score" value={cohort.avgScore.toLocaleString()} />

      <div className="flex items-center gap-3 min-w-[160px]">
        <Progress value={cohort.avgProgress} className="h-1.5 flex-1" />
        <span className="w-9 shrink-0 text-right text-xs tabular-nums text-white/50">
          {cohort.avgProgress}%
        </span>
      </div>
    </div>
  )
}
