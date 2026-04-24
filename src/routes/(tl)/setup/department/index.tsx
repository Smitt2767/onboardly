import { createFileRoute, redirect } from '@tanstack/react-router'

import { CreateDepartmentForm } from '@/features/setup/components/create-department-form'
import { protectRoute } from '@/lib/auth/auth-helpers'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(tl)/setup/department/')({
  beforeLoad: async () => {
    const { session } = await protectRoute()
    if (session.session.activeDepartmentId) {
      throw redirect({ to: '/setup/ai' })
    }
  },
  head: () => ({
    ...seo({ title: 'Create Department', noIndex: true }),
  }),
  component: CreateDepartmentForm,
})
