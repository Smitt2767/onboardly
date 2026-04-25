import { BuildIntakeFormForm } from '@/features/setup/components/build-intake-form-form'
import { createFileRoute } from '@tanstack/react-router'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(tl)/setup/intake/')({
  head: () => ({
    ...seo({ title: 'Build Intake Form', noIndex: true }),
  }),
  component: BuildIntakeFormForm,
})
