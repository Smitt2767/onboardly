import { createFileRoute } from '@tanstack/react-router'

import { BuildSkillTreeForm } from '@/features/setup/components/build-skill-tree-form'
import { protectRoute } from '@/lib/auth/auth-helpers'

export const Route = createFileRoute('/(tl)/setup/skills/')({
  beforeLoad: () => protectRoute({ data: { allowedRoles: ['team_lead'] } }),
  component: BuildSkillTreeForm,
})
