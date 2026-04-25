import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/(tl)/dashboard/reviews/')({
  component: ReviewsPage,
})

function ReviewsPage() {
  return (
    <div className="p-6">
      <p className="text-muted-foreground text-sm">Reviews — coming soon.</p>
    </div>
  )
}
