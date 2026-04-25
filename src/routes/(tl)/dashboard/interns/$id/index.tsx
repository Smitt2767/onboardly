import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/(tl)/dashboard/interns/$id/')({
  component: InternProfilePage,
})

function InternProfilePage() {
  return (
    <div className="p-6">
      <p className="text-muted-foreground text-sm">Intern Profile — coming soon.</p>
    </div>
  )
}
