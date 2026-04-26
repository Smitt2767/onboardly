import { createFileRoute } from '@tanstack/react-router'

import { SkillsPage } from '@/features/dashboard/components/skills-page'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(tl)/dashboard/skills/')({
  head: () => ({
    ...seo({ title: 'Skill Tree', noIndex: true }),
  }),
  component: SkillsPage,
})
