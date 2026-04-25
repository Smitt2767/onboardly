import { createFileRoute, redirect } from '@tanstack/react-router'

import { CreateDepartmentForm } from '@/features/setup/components/create-department-form'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(tl)/setup/department/')({
  beforeLoad: async ({ context }) => {
    if (context.session.session.activeDepartmentId) {
      throw redirect({ to: '/setup/ai' })
    }
  },
  head: () => ({
    ...seo({ title: 'Create Department', noIndex: true }),
  }),
  component: CreateDepartmentForm,
})
