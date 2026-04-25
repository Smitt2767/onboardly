import { createFileRoute } from '@tanstack/react-router'

import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(intern)/learn/week-complete/$n/')({
  head: () => ({
    ...seo({ title: 'Week Complete', noIndex: true }),
  }),
  component: WeekCompletePage,
})

function WeekCompletePage() {
  return null
}
