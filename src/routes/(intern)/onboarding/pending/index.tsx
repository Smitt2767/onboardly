import { createFileRoute } from '@tanstack/react-router'

import { CurriculumPending } from '@/features/onboarding/components/curriculum-pending'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(intern)/onboarding/pending/')({
  head: () => ({
    ...seo({ title: 'Generating Your Curriculum', noIndex: true }),
  }),
  component: CurriculumPending,
})
