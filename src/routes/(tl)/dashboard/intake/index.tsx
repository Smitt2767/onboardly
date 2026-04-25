import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/(tl)/dashboard/intake/')({
  component: IntakePage,
})

function IntakePage() {
  return (
    <div className="p-6">
      <p className="text-muted-foreground text-sm">Intake Form — coming soon.</p>
    </div>
  )
}
