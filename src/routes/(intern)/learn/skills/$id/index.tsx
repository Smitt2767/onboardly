import { createFileRoute } from '@tanstack/react-router'

import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(intern)/learn/skills/$id/')({
  head: () => ({
    ...seo({ title: 'Skill Detail', noIndex: true }),
  }),
  component: SkillDetailPage,
})

function SkillDetailPage() {
  return null
}
