import { createFileRoute } from '@tanstack/react-router'

import { IntakeForm } from '@/features/onboarding/components/intake-form'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(intern)/onboarding/')({
  head: () => ({
    ...seo({ title: 'Intake Form', noIndex: true }),
  }),
  component: IntakeForm,
})
