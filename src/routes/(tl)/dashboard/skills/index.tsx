import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/(tl)/dashboard/skills/')({
  component: SkillsPage,
})

function SkillsPage() {
  return (
    <div className="p-6">
      <p className="text-muted-foreground text-sm">Skill Tree — coming soon.</p>
    </div>
  )
}
