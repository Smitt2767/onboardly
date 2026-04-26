import { createFileRoute } from '@tanstack/react-router'

import { ReviewsPage } from '@/features/dashboard/components/reviews-page'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(tl)/dashboard/reviews/')({
  head: () => ({
    ...seo({ title: 'Reviews', noIndex: true }),
  }),
  component: ReviewsPage,
})
