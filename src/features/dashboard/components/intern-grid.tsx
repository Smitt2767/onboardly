import { Link } from '@tanstack/react-router'
import { Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { DashboardInternItem } from '../functions/get-dashboard-overview'
import { InternCard } from './intern-card'

function EmptyInterns({ inviteUrl }: { inviteUrl: string | null }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-white/8 bg-white/3 py-16 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-white/6">
        <Users className="size-6 text-white/30" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium text-white/70">No interns have joined yet.</p>
        <p className="text-xs text-white/35">Share your invite link to get started.</p>
      </div>
      {inviteUrl && (
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            navigator.clipboard.writeText(inviteUrl)
          }}
        >
          Copy Invite Link
        </Button>
      )}
    </div>
  )
}

export function InternGrid({
  interns,
  inviteUrl,
}: {
  interns: DashboardInternItem[]
  inviteUrl: string | null
}) {
  if (interns.length === 0) return <EmptyInterns inviteUrl={inviteUrl} />

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {interns.map((intern) => (
        <InternCard key={intern.id} intern={intern} />
      ))}
    </div>
  )
}
