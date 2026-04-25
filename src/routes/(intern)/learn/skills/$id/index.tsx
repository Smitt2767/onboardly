import { createFileRoute } from '@tanstack/react-router'

import { SkillDetailPage } from '@/features/learn/components/skill-detail-page'
import { seo } from '@/lib/utils/seo'

export const Route = createFileRoute('/(intern)/learn/skills/$id/')({
  head: () => ({
    ...seo({ title: 'Skill Detail', noIndex: true }),
  }),
  component: RouteComponent,
})

function RouteComponent() {
  const { id: skillId } = Route.useParams()
  return <SkillDetailPage skillId={skillId} />
}
