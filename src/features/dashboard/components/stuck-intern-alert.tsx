import { AlertCircle } from 'lucide-react'
import { Link } from '@tanstack/react-router'

type StuckIntern = { id: string; name: string; skillName: string | null }

export function StuckInternAlerts({ alerts }: { alerts: StuckIntern[] }) {
  if (alerts.length === 0) return null

  return (
    <div className="space-y-2">
      {alerts.map((intern) => (
        <div
          key={intern.id}
          className="flex items-center gap-3 rounded-lg border border-red-500/20 bg-red-500/8 px-4 py-2.5"
        >
          <AlertCircle className="size-4 shrink-0 text-red-400/80" />
          <div className="flex-1 min-w-0">
            <span className="text-sm font-medium text-red-200/80">{intern.name}</span>
            {intern.skillName && (
              <span className="text-sm text-red-200/50"> — stuck on </span>
            )}
            {intern.skillName && (
              <span className="text-sm text-red-200/70">{intern.skillName}</span>
            )}
          </div>
          <Link
            to="/dashboard/interns/$id"
            params={{ id: intern.id }}
            className="shrink-0 text-sm text-red-300 underline-offset-2 hover:underline"
          >
            View Profile
          </Link>
        </div>
      ))}
    </div>
  )
}
