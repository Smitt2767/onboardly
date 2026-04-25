import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/(tl)/dashboard/interns/')({
  component: InternsPage,
})

function InternsPage() {
  return (
    <div className="p-6">
      <p className="text-muted-foreground text-sm">Interns — coming soon.</p>
    </div>
  )
}
