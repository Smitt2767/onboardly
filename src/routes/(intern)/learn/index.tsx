import { createFileRoute, redirect } from '@tanstack/react-router'

import { getCurriculumJobStatusFn } from '@/features/curriculum/functions/get-curriculum-job-status'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(intern)/learn/')({
  beforeLoad: async ({ context }) => {
    const result = await getCurriculumJobStatusFn()
    const { submitted, job } = result.data

    if (!submitted) throw redirect({ to: '/onboarding' })
    if (job?.status !== 'complete') throw redirect({ to: '/onboarding/pending' })

    return { session: context.session, user: context.session.user }
  },
  head: () => ({
    ...seo({ title: 'Dashboard', noIndex: true }),
  }),
  component: LearnPage,
})

function LearnPage() {
  return null
}
