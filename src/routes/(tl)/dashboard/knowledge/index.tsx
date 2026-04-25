import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/(tl)/dashboard/knowledge/')({
  component: KnowledgePage,
})

function KnowledgePage() {
  return (
    <div className="p-6">
      <p className="text-muted-foreground text-sm">Knowledge Base — coming soon.</p>
    </div>
  )
}
