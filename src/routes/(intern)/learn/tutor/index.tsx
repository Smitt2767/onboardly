import { GlobalTutorPage } from '@/features/learn/components/global-tutor-page'
import { seo } from '@/lib/utils/seo'
import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

const tutorSearchSchema = z.object({
  skillId: z.string().uuid().optional(),
})

export const Route = createFileRoute('/(intern)/learn/tutor/')({
  validateSearch: tutorSearchSchema,
  head: () => ({
    ...seo({ title: 'AI Tutor', noIndex: true }),
  }),
  component: GlobalTutorPage,
})
