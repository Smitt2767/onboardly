import { createFileRoute } from '@tanstack/react-router'

import { BuildSkillTreeForm } from '@/features/setup/components/build-skill-tree-form'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(tl)/setup/skills/')({
  head: () => ({
    ...seo({ title: 'Build Skill Tree', noIndex: true }),
  }),
  component: BuildSkillTreeForm,
})
