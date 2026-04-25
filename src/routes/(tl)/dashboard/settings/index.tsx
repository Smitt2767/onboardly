import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/(tl)/dashboard/settings/')({
  component: SettingsPage,
})

function SettingsPage() {
  return (
    <div className="p-6">
      <p className="text-muted-foreground text-sm">Settings — coming soon.</p>
    </div>
  )
}
