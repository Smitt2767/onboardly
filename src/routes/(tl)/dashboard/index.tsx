import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/(tl)/dashboard/')({
  component: DashboardPage,
})

function DashboardPage() {
  return (
    <div className="p-6">
      <p className="text-muted-foreground text-sm">Dashboard — coming soon.</p>
    </div>
  )
}
